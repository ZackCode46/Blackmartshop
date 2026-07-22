"use client"

import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (!email || !password) {
      setError("Email dan password wajib diisi")
      return
    }

    setLoading(true)
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })
    setLoading(false)

    if (res?.error) {
      setError("Email atau password salah")
      return
    }

    router.push("/")
    router.refresh()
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
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 3H15L17 7H7L9 3Z" fill="white" stroke="white" strokeWidth="0.5" />
                <path d="M3 7H21L20 19C20 20.1 19.1 21 18 21H6C4.9 21 4 20.1 4 19L3 7Z" fill="white" stroke="white" strokeWidth="0.5" />
                <path d="M9 11V17M15 11V17" stroke="#111" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <span style={{ fontSize: "20px", fontWeight: 500, color: "#111", letterSpacing: "-0.3px" }}>
              BlackMartShop
            </span>
          </div>
          <p style={{ fontSize: "13px", color: "#888", margin: 0 }}>Electronics Component &amp; Microcontroller</p>
        </div>

        {/* Card */}
        <div style={{
          background: "#fff",
          border: "0.5px solid #e5e5e5",
          borderRadius: "12px",
          padding: "2rem",
          boxSizing: "border-box",
        }}>

          {/* Heading */}
          <div style={{ marginBottom: "1.75rem" }}>
            <h1 style={{ fontSize: "20px", fontWeight: 500, margin: "0 0 6px", color: "#111" }}>
              Masuk ke akun kamu
            </h1>
            <p style={{ fontSize: "14px", color: "#666", margin: 0 }}>
              Login untuk mulai belanja atau berjualan
            </p>
          </div>

          {/* OAuth Buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "1.5rem" }}>

            {/* Google */}
            <button
              onClick={() => signIn("google", { callbackUrl: "/" })}
              style={{
                display: "flex", alignItems: "center", gap: "12px",
                width: "100%", padding: "11px 16px",
                background: "#fff",
                border: "0.5px solid #ccc",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "14px", fontWeight: 500, color: "#111",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Lanjutkan dengan Google
            </button>

            {/* Facebook */}
            <button
              onClick={() => signIn("facebook", { callbackUrl: "/" })}
              style={{
                display: "flex", alignItems: "center", gap: "12px",
                width: "100%", padding: "11px 16px",
                background: "#1877F2",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "14px", fontWeight: 500, color: "#fff",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              Lanjutkan dengan Facebook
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
            {/* Email Field */}
            <div style={{ marginBottom: "12px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#555", marginBottom: "6px" }}>
                Email
              </label>
              <input
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: "100%", boxSizing: "border-box",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "0.5px solid #ccc",
                  borderRadius: "8px",
                  background: "#fff",
                  color: "#111",
                  outline: "none",
                }}
              />
            </div>

            {/* Password Field */}
            <div style={{ marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <label style={{ fontSize: "13px", fontWeight: 500, color: "#555" }}>Password</label>
                <a href="#" style={{ fontSize: "12px", color: "#2563eb", textDecoration: "none" }}>Lupa password?</a>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: "100%", boxSizing: "border-box",
                  padding: "10px 12px",
                  fontSize: "14px",
                  border: "0.5px solid #ccc",
                  borderRadius: "8px",
                  background: "#fff",
                  color: "#111",
                  outline: "none",
                }}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", padding: "11px",
                background: loading ? "#555" : "#111",
                border: "none",
                borderRadius: "8px",
                fontSize: "14px", fontWeight: 500, color: "#fff",
                cursor: loading ? "default" : "pointer",
              }}
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          {/* Register Link */}
          <p style={{ textAlign: "center", fontSize: "13px", color: "#666", margin: "1.25rem 0 0" }}>
            Belum punya akun?{" "}
            <a href="/register" style={{ color: "#111", fontWeight: 500, textDecoration: "none" }}>
              Daftar gratis
            </a>
          </p>
        </div>

        {/* Footer */}
        <p style={{ textAlign: "center", fontSize: "12px", color: "#aaa", margin: "1.25rem 0 0", lineHeight: 1.6 }}>
          Dengan masuk, kamu menyetujui{" "}
          <a href="/terms" style={{ color: "#888", textDecoration: "none" }}>Syarat &amp; Ketentuan</a>
          {" "}dan{" "}
          <a href="/privacy" style={{ color: "#888", textDecoration: "none" }}>Kebijakan Privasi</a>
          {" "}kami.
        </p>

      </div>
    </div>
  )
}
