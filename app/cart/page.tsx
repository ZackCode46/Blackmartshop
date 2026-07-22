"use client"

import Link from "next/link"
import { useCart } from "@/context/CartContext"

export default function CartPage() {

  const { cart, removeFromCart, updateQuantity } = useCart()

  // 🔥 FIX HYDRATION TANPA useEffect
  if (typeof window === "undefined") return null

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return (

    <div className="cart-page">

      <h1 className="cart-title">
        Keranjang Belanja
      </h1>

      {cart.length === 0 && (
        <div className="cart-empty">
          Keranjang kamu masih kosong 🛒
        </div>
      )}

      {cart.length > 0 && (

        <div className="cart-layout">

          <div className="cart-items">

            {cart.map((item) => (

              <div key={item.id} className="cart-item">

                <img
                  src={item.image || "/placeholder.jpg"}
                  className="cart-image"
                  alt={item.name}
                />

                <div className="cart-info">

                  <h3>{item.name}</h3>

                  <p className="cart-price">
                    Rp {item.price}
                  </p>

                  <div className="cart-qty">

                    <button onClick={() =>
                      updateQuantity(item.id, item.quantity - 1)
                    }>
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() =>
                      updateQuantity(item.id, item.quantity + 1)
                    }>
                      +
                    </button>

                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Hapus
                  </button>

                </div>

                <div className="cart-subtotal">
                  Rp {item.price * item.quantity}
                </div>

              </div>

            ))}

          </div>

          <div className="cart-summary">

            <h3>Ringkasan Belanja</h3>

            <div className="summary-row">
              <span>Total</span>
              <span>Rp {total}</span>
            </div>

            <Link href="/checkout" className="checkout-btn">
              Checkout
            </Link>

          </div>

        </div>

      )}

    </div>
  )
}