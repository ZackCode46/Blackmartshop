"use client"

import { useEffect, useState } from "react"

interface UserRow {
  id: string
  name: string | null
  email: string
  role: "ADMIN" | "BUYER" | "SELLER" | "CS"
  sellerStatus: string
  faceVerifiedAt: string | null
  createdAt: string
}

const ROLES = ["ADMIN", "BUYER", "SELLER", "CS"]

export default function UserManagementPanel() {
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState("")

  async function load() {
    setLoading(true)
    const res = await fetch("/api/admin/users")
    const data = await res.json()
    setUsers(data.users || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function changeRole(id: string, role: string) {
    setError("")
    setBusyId(id)
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    })
    setBusyId(null)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error || "Gagal mengubah role")
      return
    }
    load()
  }

  if (loading) return <p style={{ color: "#888" }}>Memuat user...</p>

  return (
    <div>
      {error && (
        <div style={{ background: "#fef2f2", border: "0.5px solid #fecaca", color: "#dc2626", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 12 }}>
          {error}
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {users.map((u) => (
          <div key={u.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid #eee", borderRadius: 8, padding: "8px 12px", fontSize: 13 }}>
            <div>
              <p style={{ fontWeight: 500 }}>{u.name || "(tanpa nama)"} — {u.email}</p>
              <p style={{ color: "#888" }}>
                {u.faceVerifiedAt ? "✅ face-verified" : "belum face-verified"}
                {u.sellerStatus !== "NONE" ? ` · seller: ${u.sellerStatus}` : ""}
              </p>
            </div>
            <select
              value={u.role}
              disabled={busyId === u.id}
              onChange={(e) => changeRole(u.id, e.target.value)}
              style={{ padding: "4px 8px", border: "0.5px solid #ccc", borderRadius: 6 }}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  )
}
