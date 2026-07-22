"use client"

import { useEffect, useState } from "react"

interface HistoryItem {
  id: string
  direction: "IN" | "OUT"
  amount: number
  note: string | null
  counterparty: string
  createdAt: string
}

interface WalletData {
  balance: number
  faceVerified: boolean
  history: HistoryItem[]
}

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID")
}

export default function WalletTransfer() {
  const [data, setData] = useState<WalletData | null>(null)
  const [receiverEmail, setReceiverEmail] = useState("")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [submitting, setSubmitting] = useState(false)

  async function load() {
    const res = await fetch("/api/wallet")
    const json = await res.json()
    setData(json)
  }

  useEffect(() => {
    load()
  }, [])

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setSuccess("")

    const amt = parseInt(amount, 10)
    if (!receiverEmail || !amt || amt <= 0) {
      setError("Email penerima dan jumlah wajib diisi dengan benar")
      return
    }

    setSubmitting(true)
    const res = await fetch("/api/wallet/transfer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverEmail, amount: amt, note }),
    })
    const json = await res.json()
    setSubmitting(false)

    if (!res.ok) {
      setError(json.error || "Transfer gagal")
      return
    }

    setSuccess("Transfer berhasil")
    setReceiverEmail("")
    setAmount("")
    setNote("")
    load()
  }

  if (!data) return <p style={{ color: "#888" }}>Memuat...</p>

  return (
    <div>
      <h2>Transfer Saldo</h2>

      <div style={{ background: "#f7f7f7", borderRadius: 12, padding: 16, marginBottom: 20, maxWidth: 420 }}>
        <p style={{ fontSize: 13, color: "#888" }}>Saldo Kamu</p>
        <p style={{ fontSize: 24, fontWeight: 700 }}>{formatRupiah(data.balance)}</p>
      </div>

      {!data.faceVerified ? (
        <div style={{ background: "#fffbeb", border: "0.5px solid #fde68a", color: "#92400e", fontSize: 13, borderRadius: 8, padding: "12px 14px", maxWidth: 420 }}>
          Kamu perlu <strong>verifikasi wajah</strong> dulu di tab "Verifikasi Wajah" sebelum bisa transfer.
        </div>
      ) : (
        <>
          {error && (
            <div style={{ background: "#fef2f2", border: "0.5px solid #fecaca", color: "#dc2626", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 12, maxWidth: 420 }}>
              {error}
            </div>
          )}
          {success && (
            <div style={{ background: "#f0fdf4", border: "0.5px solid #bbf7d0", color: "#15803d", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 12, maxWidth: 420 }}>
              {success}
            </div>
          )}

          <form onSubmit={handleTransfer} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 420, marginBottom: 24 }}>
            <div>
              <label style={{ fontSize: 13, color: "#555" }}>Email Penerima</label>
              <input
                type="email"
                value={receiverEmail}
                onChange={(e) => setReceiverEmail(e.target.value)}
                required
                style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#555" }}>Jumlah (Rp)</label>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#555" }}>Catatan (opsional)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "0.5px solid #ccc", borderRadius: 8 }}
              />
            </div>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Mengirim..." : "Kirim Transfer"}
            </button>
          </form>
        </>
      )}

      <h3 style={{ fontSize: 15, marginTop: 8 }}>Riwayat</h3>
      {data.history.length === 0 && <p style={{ color: "#888", fontSize: 13 }}>Belum ada transaksi.</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 420 }}>
        {data.history.map((h) => (
          <div key={h.id} style={{ display: "flex", justifyContent: "space-between", border: "1px solid #eee", borderRadius: 8, padding: "8px 12px", fontSize: 13 }}>
            <div>
              <p style={{ fontWeight: 500 }}>{h.direction === "IN" ? "Dari" : "Ke"} {h.counterparty}</p>
              {h.note && <p style={{ color: "#888" }}>{h.note}</p>}
            </div>
            <p style={{ color: h.direction === "IN" ? "#15803d" : "#dc2626", fontWeight: 600 }}>
              {h.direction === "IN" ? "+" : "-"}{formatRupiah(h.amount)}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
