"use client"

import { useEffect, useState, useCallback } from "react"
import FaceVerifyPanel from "./FaceVerifyPanel"

interface WalletData {
  balance: number
  faceVerified: boolean
  hasFaceEnrollment: boolean
  history: {
    id: string
    type: string
    status: string
    amount: number
    note: string | null
    createdAt: string
    direction: "in" | "out"
    fromUser: { name: string | null; email: string } | null
    toUser: { name: string | null; email: string } | null
  }[]
}

function rupiah(n: number) {
  return `Rp ${n.toLocaleString("id-ID")}`
}

export default function WalletTab() {
  const [data, setData] = useState<WalletData | null>(null)
  const [loading, setLoading] = useState(true)

  const [topupAmount, setTopupAmount] = useState("")
  const [topupError, setTopupError] = useState("")
  const [toppingUp, setToppingUp] = useState(false)

  const [toEmail, setToEmail] = useState("")
  const [transferAmount, setTransferAmount] = useState("")
  const [transferNote, setTransferNote] = useState("")
  const [transferError, setTransferError] = useState("")
  const [transferSuccess, setTransferSuccess] = useState("")
  const [transferring, setTransferring] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    fetch("/api/wallet")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  async function handleTopup(e: React.FormEvent) {
    e.preventDefault()
    setTopupError("")
    const amount = Number(topupAmount)
    if (!amount || amount < 10000) {
      setTopupError("Minimal top up Rp 10.000")
      return
    }

    setToppingUp(true)
    try {
      const res = await fetch("/api/wallet/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      })
      const d = await res.json()
      if (!res.ok) {
        setTopupError(d.error || "Gagal membuat invoice")
        return
      }
      // Buka halaman invoice Xendit (QRIS ada di sana) di tab baru.
      window.open(d.invoiceUrl, "_blank")
    } catch {
      setTopupError("Terjadi kesalahan. Coba lagi.")
    } finally {
      setToppingUp(false)
    }
  }

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault()
    setTransferError("")
    setTransferSuccess("")
    const amount = Number(transferAmount)
    if (!toEmail || !amount || amount <= 0) {
      setTransferError("Email dan nominal wajib diisi dengan benar")
      return
    }

    setTransferring(true)
    try {
      const res = await fetch("/api/wallet/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toEmail, amount, note: transferNote }),
      })
      const d = await res.json()
      if (!res.ok) {
        setTransferError(d.error || "Transfer gagal")
        return
      }
      setTransferSuccess(`Berhasil transfer ${rupiah(amount)} ke ${toEmail}`)
      setToEmail("")
      setTransferAmount("")
      setTransferNote("")
      load()
    } catch {
      setTransferError("Terjadi kesalahan. Coba lagi.")
    } finally {
      setTransferring(false)
    }
  }

  if (loading || !data) {
    return <p style={{ color: "#888" }}>Memuat...</p>
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", boxSizing: "border-box", padding: "10px 12px",
    border: "0.5px solid #ccc", borderRadius: 8,
  }

  return (
    <div>
      <h2>Wallet</h2>

      <div className="order-card" style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 13, color: "#888" }}>Saldo</p>
        <p style={{ fontSize: 28, fontWeight: 700 }}>{rupiah(data.balance)}</p>
      </div>

      {/* TOP UP */}
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 16 }}>Top Up (QRIS via Xendit)</h3>
        {topupError && (
          <div style={{ background: "#fef2f2", border: "0.5px solid #fecaca", color: "#dc2626", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 10 }}>
            {topupError}
          </div>
        )}
        <form onSubmit={handleTopup} style={{ display: "flex", gap: 8, maxWidth: 420 }}>
          <input
            type="number" min={10000} step={1000}
            placeholder="Nominal (min Rp 10.000)"
            value={topupAmount}
            onChange={(e) => setTopupAmount(e.target.value)}
            style={inputStyle}
          />
          <button className="btn-primary" disabled={toppingUp}>
            {toppingUp ? "..." : "Top Up"}
          </button>
        </form>
      </div>

      {/* FACE VERIFICATION */}
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 16 }}>Verifikasi Wajah</h3>
        <FaceVerifyPanel
          faceVerified={data.faceVerified}
          hasEnrollment={data.hasFaceEnrollment}
          onVerified={load}
        />
      </div>

      {/* TRANSFER */}
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 16 }}>Transfer ke User Lain</h3>
        {transferError && (
          <div style={{ background: "#fef2f2", border: "0.5px solid #fecaca", color: "#dc2626", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 10 }}>
            {transferError}
          </div>
        )}
        {transferSuccess && (
          <div style={{ background: "#f0fdf4", border: "0.5px solid #bbf7d0", color: "#16a34a", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 10 }}>
            {transferSuccess}
          </div>
        )}
        <form onSubmit={handleTransfer} style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 420 }}>
          <input
            type="email" placeholder="Email penerima"
            value={toEmail} onChange={(e) => setToEmail(e.target.value)}
            disabled={!data.faceVerified}
            style={inputStyle}
          />
          <input
            type="number" min={1} placeholder="Nominal"
            value={transferAmount} onChange={(e) => setTransferAmount(e.target.value)}
            disabled={!data.faceVerified}
            style={inputStyle}
          />
          <input
            type="text" placeholder="Catatan (opsional)"
            value={transferNote} onChange={(e) => setTransferNote(e.target.value)}
            disabled={!data.faceVerified}
            style={inputStyle}
          />
          <button className="btn-primary" disabled={!data.faceVerified || transferring}>
            {transferring ? "Mengirim..." : "Kirim Transfer"}
          </button>
        </form>
      </div>

      {/* HISTORY */}
      <div>
        <h3 style={{ fontSize: 16 }}>Riwayat</h3>
        {data.history.length === 0 && <p style={{ color: "#888", fontSize: 13 }}>Belum ada transaksi.</p>}
        {data.history.map((tx) => (
          <div key={tx.id} className="order-card" style={{ marginBottom: 8 }}>
            <p style={{ fontSize: 13, color: "#888" }}>{new Date(tx.createdAt).toLocaleString("id-ID")}</p>
            <p>
              {tx.type === "TOPUP" && `Top Up ${rupiah(tx.amount)}`}
              {tx.type === "TRANSFER" && tx.direction === "out" && `Kirim ${rupiah(tx.amount)} ke ${tx.toUser?.email}`}
              {tx.type === "TRANSFER" && tx.direction === "in" && `Terima ${rupiah(tx.amount)} dari ${tx.fromUser?.email}`}
            </p>
            <p style={{ fontSize: 12, color: tx.status === "SUCCESS" ? "#16a34a" : tx.status === "FAILED" ? "#dc2626" : "#888" }}>
              {tx.status}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
