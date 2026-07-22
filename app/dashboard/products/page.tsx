"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface Product {
  id: string
  name: string
  price: number
  stock: number
  image: string | null
  seller: { name: string | null; email: string; storeName: string | null }
}

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID")
}

export default function AdminProductsPage() {
  const { data: sessionData, status: sessionStatus } = useSession()
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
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
    const res = await fetch("/api/admin/products")
    const data = await res.json()
    setProducts(data.products || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function removeProduct(id: string) {
    if (!confirm("Turunkan listing produk ini?")) return
    setBusyId(id)
    await fetch(`/api/seller/products/${id}`, { method: "DELETE" })
    setBusyId(null)
    load()
  }

  if (sessionStatus === "loading" || !sessionData || sessionData.user.role !== "ADMIN") {
    return <div style={{ padding: 40 }}>Memeriksa akses...</div>
  }

  return (
    <div style={{ padding: "2rem", maxWidth: 900, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 20 }}>Kelola Produk</h1>

      {loading && <p style={{ color: "#888" }}>Memuat...</p>}
      {!loading && products.length === 0 && <p style={{ color: "#888" }}>Belum ada produk.</p>}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {products.map((p) => (
          <div key={p.id} style={{ display: "flex", gap: 12, alignItems: "center", border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
            <img
              src={p.image || "/placeholder.jpg"}
              alt={p.name}
              style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 8, background: "#f2f2f2" }}
            />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600 }}>{p.name}</p>
              <p style={{ fontSize: 13, color: "#888" }}>
                {formatRupiah(p.price)} · stok {p.stock} · {p.seller.storeName || p.seller.name || p.seller.email}
              </p>
            </div>
            <button
              className="btn-danger"
              disabled={busyId === p.id || p.stock === 0}
              onClick={() => removeProduct(p.id)}
            >
              {p.stock === 0 ? "Sudah diturunkan" : "Turunkan"}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
