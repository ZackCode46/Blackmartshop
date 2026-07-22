"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

interface Product {
  id: string
  name: string
  price: number
  stock: number
  type: "BARU" | "BEKAS"
  image: string | null
}

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID")
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const res = await fetch("/api/seller/products")
    const data = await res.json()
    setProducts(data.products || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function updateStock(id: string, stock: number) {
    setBusyId(id)
    await fetch(`/api/seller/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock }),
    })
    setBusyId(null)
    load()
  }

  async function remove(id: string) {
    if (!confirm("Hapus produk ini?")) return
    setBusyId(id)
    await fetch(`/api/seller/products/${id}`, { method: "DELETE" })
    setBusyId(null)
    load()
  }

  return (
    <div style={{ padding: "2rem", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>Produk Saya</h1>
        <Link href="/seller/products/new" className="btn-primary" style={{ textDecoration: "none" }}>
          + Tambah Produk
        </Link>
      </div>

      {loading && <p style={{ color: "#888" }}>Memuat...</p>}
      {!loading && products.length === 0 && (
        <p style={{ color: "#888" }}>Belum ada produk. Klik "Tambah Produk" untuk mulai jualan.</p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {products.map((p) => (
          <div key={p.id} style={{ display: "flex", gap: 12, alignItems: "center", border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
            <img
              src={p.image || "/placeholder.jpg"}
              alt={p.name}
              style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8, background: "#f2f2f2" }}
            />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600 }}>{p.name}</p>
              <p style={{ fontSize: 13, color: "#888" }}>{formatRupiah(p.price)} · {p.type}</p>
            </div>
            <div>
              <label style={{ fontSize: 12, color: "#888", display: "block" }}>Stok</label>
              <input
                type="number"
                min={0}
                defaultValue={p.stock}
                disabled={busyId === p.id}
                onBlur={(e) => {
                  const v = Number(e.target.value)
                  if (v !== p.stock && v >= 0) updateStock(p.id, v)
                }}
                style={{ width: 70, padding: "6px 8px", border: "0.5px solid #ccc", borderRadius: 6 }}
              />
            </div>
            <button
              className="btn-danger"
              disabled={busyId === p.id}
              onClick={() => remove(p.id)}
            >
              Hapus
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
