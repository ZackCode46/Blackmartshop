"use client"

import { useSession, signOut } from "next-auth/react"
import { useState } from "react"
import SellerUpgradeTab from "@/components/SellerUpgradeTab"
import FaceVerification from "@/components/FaceVerification"
import WalletTransfer from "@/components/WalletTransfer"

export default function AccountPage() {
  const { data: session } = useSession()
  const [tab, setTab] = useState("profile")

  if (!session) {
    return <div style={{ padding: 40 }}>Harus login dulu</div>
  }

  return (
    <div className="account-page">

      {/* SIDEBAR */}
      <div className="account-sidebar">

        <div className="account-user">
          <img
            src={
              session.user.image ||
              `https://ui-avatars.com/api/?name=${session.user.name}`
            }
            className="account-avatar"
            referrerPolicy="no-referrer"
          />
          <div>
            <p>{session.user.name}</p>
            <small
              style={{
                display: "block",
                maxWidth: "180px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={session.user.email || ""}
            >
              {session.user.email}
            </small>
          </div>
        </div>

        <ul>
          <li onClick={() => setTab("profile")}>👤 Profile</li>
          <li onClick={() => setTab("orders")}>📦 Transaksi</li>
          <li onClick={() => setTab("shipping")}>🚚 Pengiriman</li>
          <li onClick={() => setTab("address")}>📍 Alamat</li>
          <li onClick={() => setTab("seller")}>🏪 Jadi Seller</li>
          <li onClick={() => setTab("faceverify")}>🔐 Verifikasi Wajah</li>
          <li onClick={() => setTab("wallet")}>💸 Transfer Saldo</li>
          <li onClick={() => setTab("notif")}>🔔 Notifikasi</li>
          <li onClick={() => setTab("security")}>🔒 Keamanan</li>
        </ul>

      </div>

      {/* CONTENT */}
      <div className="account-content">

        {tab === "profile" && (
          <div>
            <h2>Profil Saya</h2>

            <img
              src={
                session.user.image ||
                `https://ui-avatars.com/api/?name=${session.user.name}`
              }
              className="account-avatar"
              referrerPolicy="no-referrer"
            />

            <p>Nama: {session.user.name}</p>
            <p
              style={{
                maxWidth: "300px",
                overflowWrap: "break-word",
                wordBreak: "break-word",
              }}
            >
              Email: {session.user.email}
            </p>
            <p>Role: {session.user.role}</p>

            <button className="btn-primary">
              Edit Profil
            </button>
          </div>
        )}

        {tab === "orders" && (
          <div>
            <h2>Riwayat Transaksi</h2>

            <div className="order-card">
              <p>Order ID: INV-123</p>
              <p>Status: PAID</p>
              <p>Total: Rp 250.000</p>
            </div>

          </div>
        )}

        {tab === "shipping" && (
          <div>
            <h2>Status Pengiriman</h2>

            <div className="shipping-card">
              <p>Produk: Arduino Uno</p>
              <p>Status: 🚚 Sedang Dikirim</p>
              <p>Estimasi: 2 hari lagi</p>
            </div>

          </div>
        )}

        {tab === "address" && (
          <div>
            <h2>Alamat Pengiriman</h2>

            <p>Jl. Contoh No.123</p>
            <button className="btn-primary">
              Edit Alamat
            </button>
          </div>
        )}

        {tab === "seller" && <SellerUpgradeTab />}

        {tab === "faceverify" && <FaceVerification />}

        {tab === "wallet" && <WalletTransfer />}

        {tab === "notif" && (
          <div>
            <h2>Notifikasi</h2>

            <label>
              <input type="checkbox" /> Promo
            </label>

            <label>
              <input type="checkbox" /> Update Order
            </label>
          </div>
        )}

        {tab === "security" && (
          <div>
            <h2>Keamanan</h2>

            <button
              onClick={() => signOut()}
              className="btn-danger"
            >
              Logout
            </button>
          </div>
        )}

      </div>

    </div>
  )
}