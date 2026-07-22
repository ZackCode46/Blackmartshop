"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import SellerVerificationPanel from "@/components/SellerVerificationPanel"
import UserManagementPanel from "@/components/UserManagementPanel"

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return
    if (!session || session.user.role !== "ADMIN") {
      router.push("/")
    }
  }, [session, status, router])

  if (status === "loading" || !session || session.user.role !== "ADMIN") {
    return <div style={{ padding: 40 }}>Memeriksa akses...</div>
  }

  return (
    <div style={{ padding: "2rem", maxWidth: 960, margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>Admin Dashboard</h1>
      <p style={{ color: "#666", marginBottom: 24 }}>
        Masuk sebagai {session.user.name} ({session.user.email}) — role: {session.user.role}
      </p>

      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>🛍️ Verifikasi Seller</h2>
        <SellerVerificationPanel />
      </div>

      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>👥 Kelola User</h2>
        <UserManagementPanel />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <Link href="/dashboard/products" style={{ textDecoration: "none", color: "inherit" }}>
          <div style={{ border: "1px solid #e5e5e5", borderRadius: 12, padding: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>📦 Kelola Produk</h2>
            <p style={{ fontSize: 13, color: "#888" }}>Moderasi listing produk semua seller</p>
          </div>
        </Link>
        <Link href="/dashboard/orders" style={{ textDecoration: "none", color: "inherit" }}>
          <div style={{ border: "1px solid #e5e5e5", borderRadius: 12, padding: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>💳 Transaksi</h2>
            <p style={{ fontSize: 13, color: "#888" }}>Monitor & update status pembayaran/order</p>
          </div>
        </Link>
        <Link href="/dashboard/settings" style={{ textDecoration: "none", color: "inherit" }}>
          <div style={{ border: "1px solid #e5e5e5", borderRadius: 12, padding: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>⚙️ Settings</h2>
            <p style={{ fontSize: 13, color: "#888" }}>Ringkasan platform & kelola voucher</p>
          </div>
        </Link>
      </div>

      <p style={{ fontSize: 12, color: "#aaa", marginTop: 24 }}>
        Voucher di Settings baru bisa dibuat/dinonaktifkan — belum ada input redeem kode voucher
        di halaman checkout.
      </p>
    </div>
  )
}
