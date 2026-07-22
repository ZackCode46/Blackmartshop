"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface OrderItem {
  id: string
  qty: number
  price: number
  product: { name: string }
}

interface Order {
  id: string
  total: number
  status: string
  paymentMethod: string
  paymentStatus: string
  createdAt: string
  user: { name: string | null; email: string }
  items: OrderItem[]
}

const STATUS_OPTIONS = ["PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELLED"]

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID")
}

export default function AdminOrdersPage() {
  const { data: sessionData, status: sessionStatus } = useSession()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    if (sessionStatus === "loading") return
    if (!sessionData || sessionData.user.role !== "ADMIN") {
      router.push("/")
    }
  }, [sessionData, sessionStatus, router])

  async function load() {
    setLoading(true)
    const res = await fetch("/api/admin/orders")
    const data = await res.json()
    setOrders(data.orders || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function updateStatus(id: string, status: string) {
    setBusyId(id)
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    setBusyId(null)
    load()
  }

  if (sessionStatus === "loading" || !sessionData || sessionData.user.role !== "ADMIN") {
    return <div style={{ padding: 40 }}>Memeriksa akses...</div>
  }

  return (
    <div style={{ padding: "2rem", maxWidth: 1000, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 20 }}>Transaksi</h1>

      {loading && <p style={{ color: "#888" }}>Memuat...</p>}
      {!loading && orders.length === 0 && <p style={{ color: "#888" }}>Belum ada order.</p>}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {orders.map((o) => (
          <div key={o.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <div>
                <p style={{ fontWeight: 600 }}>{o.user.name || o.user.email}</p>
                <p style={{ fontSize: 12, color: "#888" }}>
                  {o.paymentMethod} · bayar: {o.paymentStatus} · {new Date(o.createdAt).toLocaleString("id-ID")}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontWeight: 700 }}>{formatRupiah(o.total)}</p>
                <select
                  value={o.status}
                  disabled={busyId === o.id}
                  onChange={(e) => updateStatus(o.id, e.target.value)}
                  style={{ padding: "4px 8px", border: "0.5px solid #ccc", borderRadius: 6, fontSize: 13 }}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ marginTop: 8, fontSize: 13, color: "#666" }}>
              {o.items.map((it) => (
                <p key={it.id}>{it.qty}x {it.product.name} — {formatRupiah(it.price * it.qty)}</p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
