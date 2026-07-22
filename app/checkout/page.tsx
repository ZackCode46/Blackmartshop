"use client"

import { useCart } from "@/context/CartContext"
import { useState } from "react"
import { useRouter } from "next/navigation"

const METHODS = [
  { value: "QRIS", label: "QRIS (Xendit)" },
  { value: "BANK_TRANSFER", label: "Transfer Bank Manual" },
  { value: "COD", label: "Bayar di Tempat (COD)" },
]

export default function CheckoutPage() {

  const { cart, clearCart } = useCart()
  const router = useRouter()

  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("QRIS")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const [voucherInput, setVoucherInput] = useState("")
  const [voucher, setVoucher] = useState<{ code: string; discount: number } | null>(null)
  const [voucherError, setVoucherError] = useState("")
  const [checkingVoucher, setCheckingVoucher] = useState(false)

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  const discount = voucher ? Math.min(voucher.discount, subtotal - 1) : 0
  const total = subtotal - discount

  async function applyVoucher() {
    setVoucherError("")
    if (!voucherInput.trim()) return
    setCheckingVoucher(true)
    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: voucherInput.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setVoucherError(data.error || "Voucher tidak valid")
        setVoucher(null)
      } else {
        setVoucher({ code: data.code, discount: data.discount })
      }
    } catch {
      setVoucherError("Gagal memeriksa voucher")
    }
    setCheckingVoucher(false)
  }

  function removeVoucher() {
    setVoucher(null)
    setVoucherInput("")
    setVoucherError("")
  }

  const handleCheckout = async () => {
    setError("")

    if (!name || !phone || !address) {
      setError("Isi data terlebih dahulu")
      return
    }
    if (cart.length === 0) {
      setError("Keranjang kosong")
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({ id: i.id, quantity: i.quantity })),
          address,
          phone,
          paymentMethod,
          voucherCode: voucher?.code,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Gagal membuat order")
        setSubmitting(false)
        return
      }

      clearCart()

      if (data.invoiceUrl) {
        // QRIS: buka halaman invoice Xendit untuk pembayaran.
        window.location.href = data.invoiceUrl
        return
      }

      router.push("/account?tab=orders")
    } catch {
      setError("Terjadi kesalahan. Coba lagi.")
      setSubmitting(false)
    }
  }

  return (

    <div className="checkout-page">

      <h1>Checkout</h1>

      <div className="checkout-layout">

        {/* ORDER ITEMS */}

        <div className="checkout-items">

          {cart.map((item) => (

            <div key={item.id} className="checkout-item">

              <img
                src={item.image}
                className="checkout-image"
              />

              <div>

                <h3>{item.name}</h3>

                <p>
                  {item.quantity} x Rp {item.price}
                </p>

              </div>

              <div>

                Rp {item.price * item.quantity}

              </div>

            </div>

          ))}

        </div>


        {/* CHECKOUT FORM */}

        <div className="checkout-summary">

          <h3>Data Pembeli</h3>

          {error && (
            <div style={{ background: "#fef2f2", border: "0.5px solid #fecaca", color: "#dc2626", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 10 }}>
              {error}
            </div>
          )}

          <input
            placeholder="Nama"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
          />

          <input
            placeholder="No. HP"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value)
            }
          />

          <textarea
            placeholder="Alamat"
            value={address}
            onChange={(e) =>
              setAddress(e.target.value)
            }
          />

          <div style={{ margin: "12px 0" }}>
            <p style={{ fontSize: 13, color: "#555", marginBottom: 6 }}>Metode Pembayaran</p>
            {METHODS.map((m) => (
              <label key={m.value} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, fontSize: 14 }}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value={m.value}
                  checked={paymentMethod === m.value}
                  onChange={() => setPaymentMethod(m.value)}
                />
                {m.label}
              </label>
            ))}
          </div>

          <div style={{ margin: "12px 0" }}>
            <p style={{ fontSize: 13, color: "#555", marginBottom: 6 }}>Kode Voucher (opsional)</p>
            {voucher ? (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f0fdf4", border: "0.5px solid #bbf7d0", borderRadius: 8, padding: "8px 12px", fontSize: 13 }}>
                <span>✅ {voucher.code} — potongan Rp {voucher.discount.toLocaleString("id-ID")}</span>
                <button type="button" onClick={removeVoucher} style={{ color: "#dc2626", background: "none", border: "none", cursor: "pointer" }}>
                  Hapus
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  placeholder="Masukkan kode"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="button" onClick={applyVoucher} disabled={checkingVoucher} className="btn-primary">
                  {checkingVoucher ? "..." : "Terapkan"}
                </button>
              </div>
            )}
            {voucherError && (
              <p style={{ color: "#dc2626", fontSize: 12, marginTop: 4 }}>{voucherError}</p>
            )}
          </div>

          <div className="checkout-total">
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#666" }}>
              <span>Subtotal</span>
              <span>Rp {subtotal.toLocaleString("id-ID")}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#15803d" }}>
                <span>Diskon</span>
                <span>-Rp {discount.toLocaleString("id-ID")}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, marginTop: 4 }}>
              <span>Total</span>
              <span>Rp {total.toLocaleString("id-ID")}</span>
            </div>
          </div>

          <button
            className="checkout-btn"
            onClick={handleCheckout}
            disabled={submitting}
          >
            {submitting ? "Memproses..." : "Place Order"}
          </button>

        </div>

      </div>

    </div>

  )
}
