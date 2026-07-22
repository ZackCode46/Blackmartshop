"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface Stats {
  totalUsers: number
  totalBuyers: number
  totalSellers: number
  totalCs: number
  pendingSellerApps: number
  totalProducts: number
  totalOrders: number
  revenue: number
}

interface Voucher {
  id: string
  code: string
  discount: number
  active: boolean
}

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID")
}

export default function AdminSettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [stats, setStats] = useState<Stats | null>(null)
  const [vouchers, setVouchers] = useState<Voucher[]>([])
  const [code, setCode] = useState("")
  const [discount, setDiscount] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (status === "loading") return
    if (!session || session.user.role !== "ADMIN") {
      router.push("/")
    }
  }, [session, status, router])

  async function loadStats() {
    const res = await fetch("/api/admin/stats")
    setStats(await res.json())
  }

  async function loadVouchers() {
    const res = await fetch("/api/admin/vouchers")
    const data = await res.json()
    setVouchers(data.vouchers || [])
  }

  useEffect(() => {
    loadStats()
    loadVouchers()
  }, [])

  async function createVoucher(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    const disc = Number(discount)
    if (!code || !disc || disc <= 0) {
      setError("Kode dan nilai diskon wajib diisi")
      return
    }

    setBusy(true)
    const res = await fetch("/api/admin/vouchers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, discount: disc }),
    })
    const data = await res.json()
    setBusy(false)

    if (!res.ok) {
      setError(data.error || "Gagal membuat voucher")
      return
    }
    setCode("")
    setDiscount("")
    loadVouchers()
  }

  async function toggleVoucher(id: string, active: boolean) {
    setBusy(true)
    await fetch(`/api/admin/vouchers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active }),
    })
    setBusy(false)
    loadVouchers()
  }

  if (status === "loading" || !session || session.user.role !== "ADMIN") {
    return <div style={{ padding: 40 }}>Memeriksa akses...</div>
  }

  return (
    <div style={{ padding: "2rem", maxWidth: 900, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 20 }}>Settings</h1>

      <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>📊 Ringkasan Platform</h2>
      {!stats ? (
        <p style={{ color: "#888" }}>Memuat...</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 32 }}>
          {[
            ["Total User", stats.totalUsers],
            ["Buyer", stats.totalBuyers],
            ["Seller", stats.totalSellers],
            ["CS", stats.totalCs],
            ["Pengajuan Seller Pending", stats.pendingSellerApps],
            ["Total Produk", stats.totalProducts],
            ["Total Order", stats.totalOrders],
            ["Revenue (lunas)", formatRupiah(stats.revenue)],
          ].map(([label, value]) => (
            <div key={label as string} style={{ border: "1px solid #eee", borderRadius: 12, padding: 16 }}>
              <p style={{ fontSize: 12, color: "#888" }}>{label}</p>
              <p style={{ fontSize: 20, fontWeight: 700 }}>{value}</p>
            </div>
          ))}
        </div>
      )}

      <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>🎟️ Voucher</h2>

      {error && (
        <div style={{ background: "#fef2f2", border: "0.5px solid #fecaca", color: "#dc2626", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 12, maxWidth: 420 }}>
          {error}
        </div>
      )}

      <form onSubmit={createVoucher} style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="KODE"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          style={{ padding: "8px 10px", border: "0.5px solid #ccc", borderRadius: 8, width: 160 }}
        />
        <input
          type="number"
          placeholder="Diskon (Rp)"
          min={1}
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
          style={{ padding: "8px 10px", border: "0.5px solid #ccc", borderRadius: 8, width: 140 }}
        />
        <button type="submit" className="btn-primary" disabled={busy}>
          Buat Voucher
        </button>
      </form>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 420 }}>
        {vouchers.map((v) => (
          <div key={v.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid #eee", borderRadius: 8, padding: "8px 12px", fontSize: 13 }}>
            <div>
              <p style={{ fontWeight: 600 }}>{v.code}</p>
              <p style={{ color: "#888" }}>Potongan {formatRupiah(v.discount)}</p>
            </div>
            <button
              className={v.active ? "btn-danger" : "btn-primary"}
              disabled={busy}
              onClick={() => toggleVoucher(v.id, !v.active)}
            >
              {v.active ? "Nonaktifkan" : "Aktifkan"}
            </button>
          </div>
        ))}
        {vouchers.length === 0 && <p style={{ color: "#888", fontSize: 13 }}>Belum ada voucher.</p>}
      </div>
    </div>
  )
}
