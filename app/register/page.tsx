"use client"

import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (!name || !email || !password || !confirmPassword) {
      setError("Semua field wajib diisi")
      return
    }
    if (password.length < 8) {
      setError("Password minimal 8 karakter")
      return
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Gagal mendaftar")
        setLoading(false)
        return
      }

      // Auto sign-in right after successful registration
      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      setLoading(false)

      if (signInRes?.error) {
        // Registered fine but auto-login failed — send them to login manually
        router.push("/login")
        return
      }

      router.push("/")
      router.refresh()
    } catch {
      setLoading(false)
      setError("Terjadi kesalahan. Coba lagi.")
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--color-background-tertiary, #f5f5f3)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1rem",
      fontFamily: "sans-serif",
    }}>
      <div style={{ width: "100%", maxWidth: "420px" }}>

        {/* Brand Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <div style={{
              width: "36px", height: "36px",
              background: "#111",
              borderRadius: "8px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M9 3H15L17 7H7L9 3Z" fill="white" />
                <path d="M3 7H21L20 19C20 20.1 19.1 21 18 21H6C4.9 21 4 20.1 4 19L3 7Z" fill="white" />
                <path d="M9 11V17M15 11V17" stroke="#111" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <span style={{ fontSize: "20px", fontWeight: 500, color: "#111" }}>
              BlackMartShop
            </span>
          </div>
          <p style={{ fontSize: "13px", color: "#888", margin: 0 }}>
            Electronics Component & Microcontroller
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: "#fff",
          border: "0.5px solid #e5e5e5",
          borderRadius: "12px",
          padding: "2rem",
        }}>

          {/* Heading */}
          <div style={{ marginBottom: "1.75rem" }}>
            <h1 style={{ fontSize: "20px", fontWeight: 500, margin: "0 0 6px", color: "#111" }}>
              Buat akun baru
            </h1>
            <p style={{ fontSize: "14px", color: "#666", margin: 0 }}>
              Daftar untuk mulai belanja atau berjualan
            </p>
          </div>

          {/* OAuth */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "1.5rem" }}>
            <button
              onClick={() => signIn("google")}
              style={{
                padding: "11px 16px",
                border: "0.5px solid #ccc",
                borderRadius: "8px",
                background: "#fff",
                cursor: "pointer",
              }}
            >
              Daftar dengan Google
            </button>

            <button
              onClick={() => signIn("facebook")}
              style={{
                padding: "11px 16px",
                borderRadius: "8px",
                background: "#1877F2",
                color: "#fff",
                border: "none",
                cursor: "pointer",
              }}
            >
              Daftar dengan Facebook
            </button>
          </div>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "1.5rem" }}>
            <div style={{ flex: 1, height: "0.5px", background: "#e5e5e5" }} />
            <span style={{ fontSize: "12px", color: "#aaa" }}>atau</span>
            <div style={{ flex: 1, height: "0.5px", background: "#e5e5e5" }} />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: "#fef2f2", border: "0.5px solid #fecaca",
              color: "#dc2626", fontSize: "13px",
              borderRadius: "8px", padding: "10px 12px",
              marginBottom: "12px",
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Nama */}
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "13px", color: "#555" }}>Nama Lengkap</label>
              <input
                type="text"
                placeholder="Nama kamu"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "0.5px solid #ccc",
                  borderRadius: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Email */}
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "13px", color: "#555" }}>Email</label>
              <input
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "0.5px solid #ccc",
                  borderRadius: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "13px", color: "#555" }}>Password</label>
              <input
                type="password"
                placeholder="Minimal 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "0.5px solid #ccc",
                  borderRadius: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Confirm Password */}
            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ fontSize: "13px", color: "#555" }}>Konfirmasi Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "0.5px solid #ccc",
                  borderRadius: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "11px",
                background: loading ? "#555" : "#111",
                borderRadius: "8px",
                color: "#fff",
                border: "none",
                cursor: loading ? "default" : "pointer",
              }}
            >
              {loading ? "Memproses..." : "Daftar"}
            </button>
          </form>

          {/* Login Link */}
          <p style={{ textAlign: "center", fontSize: "13px", marginTop: "1.25rem" }}>
            Sudah punya akun?{" "}
            <a href="/login" style={{ color: "#111", fontWeight: 500 }}>
              Masuk
            </a>
          </p>

        </div>

        {/* Footer */}
        <p style={{ textAlign: "center", fontSize: "12px", color: "#aaa", marginTop: "1.25rem" }}>
          Dengan mendaftar, kamu menyetujui Syarat & Ketentuan dan Kebijakan Privasi kami.
        </p>

      </div>
    </div>
  )
}