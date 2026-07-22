"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function NewProductPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [stock, setStock] = useState("")
  const [type, setType] = useState<"BARU" | "BEKAS">("BARU")
  const [description, setDescription] = useState("")
  const [image, setImage] = useState<File | null>(null)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (!name || !price || !stock) {
      setError("Nama, harga, dan stok wajib diisi")
      return
    }

    const form = new FormData()
    form.append("name", name)
    form.append("price", price)
    form.append("stock", stock)
    form.append("type", type)
    form.append("description", description)
    if (image) form.append("image", image)

    setSubmitting(true)
    const res = await fetch("/api/seller/products", { method: "POST", body: form })
    const data = await res.json()
    setSubmitting(false)

    if (!res.ok) {
      setError(data.error || "Gagal menambahkan produk")
      return
    }

    router.push("/seller/products")
  }

  return (
    <div style={{ padding: "2rem", maxWidth: 480, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 20 }}>Tambah Produk</h1>

      {error && (
        <div style={{ background: "#fef2f2", border: "0.5px solid #fecaca", color: "#dc2626", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 16 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div>
          <label style={{ fontSize: 13, color: "#555" }}>Nama Produk</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
          />
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 13, color: "#555" }}>Harga (Rp)</label>
            <input
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 13, color: "#555" }}>Stok</label>
            <input
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
              style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: 13, color: "#555" }}>Kondisi</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "BARU" | "BEKAS")}
            style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
          >
            <option value="BARU">Baru</option>
            <option value="BEKAS">Bekas</option>
          </select>
        </div>

        <div>
          <label style={{ fontSize: 13, color: "#555" }}>Deskripsi (opsional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
          />
        </div>

        <div>
          <label style={{ fontSize: 13, color: "#555" }}>Foto Produk (opsional)</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
          />
        </div>

        <button type="submit" className="btn-primary" disabled={submitting} style={{ marginTop: 8 }}>
          {submitting ? "Menyimpan..." : "Simpan Produk"}
        </button>
      </form>
    </div>
  )
}
