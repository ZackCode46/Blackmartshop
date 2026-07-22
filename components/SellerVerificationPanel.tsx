"use client"

import { useEffect, useState } from "react"

interface Application {
  id: string
  name: string | null
  email: string
  phone: string | null
  address: string | null
  storeName: string | null
  storeDescription: string | null
  sellerStatus: "PENDING" | "REJECTED"
  sellerNote: string | null
  sellerAppliedAt: string | null
  idPhotoPath: string | null
  selfiePhotoPath: string | null
}

export default function SellerVerificationPanel() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [rejectNote, setRejectNote] = useState<Record<string, string>>({})

  async function load() {
    setLoading(true)
    const res = await fetch("/api/admin/sellers")
    const data = await res.json()
    setApps(data.applications || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function act(id: string, action: "approve" | "reject") {
    const note = rejectNote[id] || ""
    if (action === "reject" && !note.trim()) {
      alert("Isi alasan penolakan dulu")
      return
    }
    setBusyId(id)
    const res = await fetch(`/api/admin/sellers/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, note }),
    })
    setBusyId(null)
    if (res.ok) {
      load()
    } else {
      const data = await res.json().catch(() => ({}))
      alert(data.error || "Gagal memproses")
    }
  }

  if (loading) return <p style={{ color: "#888" }}>Memuat pengajuan...</p>

  const pending = apps.filter((a) => a.sellerStatus === "PENDING")

  if (pending.length === 0) {
    return <p style={{ color: "#888" }}>Tidak ada pengajuan seller yang menunggu.</p>
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {pending.map((app) => (
        <div key={app.id} style={{ border: "1px solid #e5e5e5", borderRadius: 12, padding: 16 }}>
          <p style={{ fontWeight: 600 }}>{app.storeName}</p>
          <p style={{ fontSize: 13, color: "#666" }}>{app.name} — {app.email}</p>
          <p style={{ fontSize: 13, color: "#666" }}>{app.phone} — {app.address}</p>
          {app.storeDescription && (
            <p style={{ fontSize: 13, color: "#888", marginTop: 4 }}>{app.storeDescription}</p>
          )}

          <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
            {app.idPhotoPath && (
              <a href={`/api/seller/documents/${app.idPhotoPath}`} target="_blank" rel="noreferrer">
                <img
                  src={`/api/seller/documents/${app.idPhotoPath}`}
                  alt="KTP"
                  style={{ width: 120, height: 80, objectFit: "cover", borderRadius: 8, border: "1px solid #ddd" }}
                />
              </a>
            )}
            {app.selfiePhotoPath && (
              <a href={`/api/seller/documents/${app.selfiePhotoPath}`} target="_blank" rel="noreferrer">
                <img
                  src={`/api/seller/documents/${app.selfiePhotoPath}`}
                  alt="Selfie"
                  style={{ width: 120, height: 80, objectFit: "cover", borderRadius: 8, border: "1px solid #ddd" }}
                />
              </a>
            )}
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center", flexWrap: "wrap" }}>
            <button
              className="btn-primary"
              disabled={busyId === app.id}
              onClick={() => act(app.id, "approve")}
            >
              Setujui
            </button>
            <input
              type="text"
              placeholder="Alasan tolak..."
              value={rejectNote[app.id] || ""}
              onChange={(e) => setRejectNote({ ...rejectNote, [app.id]: e.target.value })}
              style={{ padding: "8px 10px", border: "0.5px solid #ccc", borderRadius: 8, fontSize: 13, flex: 1, minWidth: 160 }}
            />
            <button
              className="btn-danger"
              disabled={busyId === app.id}
              onClick={() => act(app.id, "reject")}
            >
              Tolak
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
