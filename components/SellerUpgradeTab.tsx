"use client"

import { useEffect, useState } from "react"

interface SellerInfo {
  role: string
  sellerStatus: "NONE" | "PENDING" | "APPROVED" | "REJECTED"
  storeName: string | null
  storeDescription: string | null
  sellerNote: string | null
  sellerAppliedAt: string | null
}

export default function SellerUpgradeTab() {
  const [info, setInfo] = useState<SellerInfo | null>(null)
  const [loadingInfo, setLoadingInfo] = useState(true)

  const [storeName, setStoreName] = useState("")
  const [storeDescription, setStoreDescription] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [idPhoto, setIdPhoto] = useState<File | null>(null)
  const [selfiePhoto, setSelfiePhoto] = useState<File | null>(null)

  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    fetch("/api/seller/apply")
      .then((r) => r.json())
      .then((data) => setInfo(data))
      .catch(() => setInfo(null))
      .finally(() => setLoadingInfo(false))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (!storeName || !phone || !address) {
      setError("Nama toko, no. HP, dan alamat wajib diisi")
      return
    }
    if (!idPhoto || !selfiePhoto) {
      setError("Foto KTP dan foto selfie wajib diunggah")
      return
    }

    const form = new FormData()
    form.append("storeName", storeName)
    form.append("storeDescription", storeDescription)
    form.append("phone", phone)
    form.append("address", address)
    form.append("idPhoto", idPhoto)
    form.append("selfiePhoto", selfiePhoto)

    setSubmitting(true)
    try {
      const res = await fetch("/api/seller/apply", { method: "POST", body: form })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal mengirim pengajuan")
        setSubmitting(false)
        return
      }
      setSubmitted(true)
      setSubmitting(false)
    } catch {
      setError("Terjadi kesalahan. Coba lagi.")
      setSubmitting(false)
    }
  }

  if (loadingInfo) {
    return <p style={{ color: "#888" }}>Memuat...</p>
  }

  if (info?.role === "SELLER" || info?.role === "ADMIN") {
    return (
      <div>
        <h2>Jadi Seller</h2>
        <p>✅ Akun kamu sudah berstatus Seller.</p>
        <a href="/seller/products" className="btn-primary" style={{ display: "inline-block", marginTop: 12, textDecoration: "none" }}>
          Kelola Produk Saya
        </a>
      </div>
    )
  }

  const status = submitted ? "PENDING" : info?.sellerStatus ?? "NONE"

  if (status === "PENDING") {
    return (
      <div>
        <h2>Jadi Seller</h2>
        <div className="order-card">
          <p>⏳ Pengajuan toko <strong>{info?.storeName || storeName}</strong> sedang direview admin.</p>
          <p style={{ fontSize: 13, color: "#888" }}>Biasanya diproses 1x24 jam.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h2>Jadi Seller</h2>
      <p style={{ color: "#666", fontSize: 14, marginBottom: 16 }}>
        Lengkapi data di bawah untuk mulai berjualan. Pengajuan akan direview admin.
      </p>

      {status === "REJECTED" && info?.sellerNote && (
        <div style={{
          background: "#fef2f2", border: "0.5px solid #fecaca",
          color: "#dc2626", fontSize: 13,
          borderRadius: 8, padding: "10px 12px", marginBottom: 16,
        }}>
          Pengajuan sebelumnya ditolak: {info.sellerNote}. Silakan ajukan ulang.
        </div>
      )}

      {error && (
        <div style={{
          background: "#fef2f2", border: "0.5px solid #fecaca",
          color: "#dc2626", fontSize: 13,
          borderRadius: 8, padding: "10px 12px", marginBottom: 16,
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 420 }}>
        <div>
          <label style={{ fontSize: 13, color: "#555" }}>Nama Toko</label>
          <input
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            required
            style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
          />
        </div>

        <div>
          <label style={{ fontSize: 13, color: "#555" }}>Deskripsi Toko (opsional)</label>
          <textarea
            value={storeDescription}
            onChange={(e) => setStoreDescription(e.target.value)}
            rows={3}
            style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
          />
        </div>

        <div>
          <label style={{ fontSize: 13, color: "#555" }}>No. HP</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
          />
        </div>

        <div>
          <label style={{ fontSize: 13, color: "#555" }}>Alamat</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
          />
        </div>

        <div>
          <label style={{ fontSize: 13, color: "#555" }}>Foto KTP</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setIdPhoto(e.target.files?.[0] || null)}
            required
            style={{ width: "100%", fontSize: 13 }}
          />
        </div>

        <div>
          <label style={{ fontSize: 13, color: "#555" }}>Foto Selfie (pegang KTP)</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setSelfiePhoto(e.target.files?.[0] || null)}
            required
            style={{ width: "100%", fontSize: 13 }}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary"
          style={{ marginTop: 8 }}
        >
          {submitting ? "Mengirim..." : "Ajukan Jadi Seller"}
        </button>
      </form>
    </div>
  )
}
