"use client"

import { useEffect, useRef, useState } from "react"

type Step = "idle" | "camera-on" | "enrolling" | "verify-open" | "verify-blink" | "verifying" | "done"

interface Props {
  faceVerified: boolean
  hasEnrollment: boolean
  onVerified: () => void
}

function captureFrame(video: HTMLVideoElement): string {
  const canvas = document.createElement("canvas")
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(video, 0, 0)
  return canvas.toDataURL("image/jpeg", 0.9)
}

export default function FaceVerifyPanel({ faceVerified, hasEnrollment: hasEnrollmentProp, onVerified }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [step, setStep] = useState<Step>("idle")
  const [error, setError] = useState("")
  const [hasEnrollment, setHasEnrollment] = useState(hasEnrollmentProp)

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  async function startCamera() {
    setError("")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setStep("camera-on")
    } catch {
      setError("Tidak bisa mengakses kamera. Pastikan izin kamera diaktifkan.")
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }

  async function handleEnroll() {
    if (!videoRef.current) return
    setError("")
    setStep("enrolling")
    const image = captureFrame(videoRef.current)

    try {
      const res = await fetch("/api/wallet/face/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal mendaftarkan wajah")
        setStep("camera-on")
        return
      }
      setHasEnrollment(true)
      stopCamera()
      setStep("idle")
    } catch {
      setError("Terjadi kesalahan. Coba lagi.")
      setStep("camera-on")
    }
  }

  // Alur verifikasi: ambil 1 foto mata terbuka normal, minta user berkedip,
  // lalu ambil foto ke-2 sesaat setelah itu. Server membandingkan Eye Aspect
  // Ratio di dua foto untuk memastikan ini bukan foto statis.
  async function handleVerify() {
    if (!videoRef.current) return
    setError("")
    setStep("verify-open")
    const imageOpen = captureFrame(videoRef.current)

    await new Promise((r) => setTimeout(r, 1200))
    setStep("verify-blink")
    // beri waktu user untuk berkedip
    await new Promise((r) => setTimeout(r, 1500))
    const imageBlink = captureFrame(videoRef.current)

    setStep("verifying")
    try {
      const res = await fetch("/api/wallet/face/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageOpen, imageBlink }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Verifikasi gagal")
        setStep("camera-on")
        return
      }
      stopCamera()
      setStep("done")
      onVerified()
    } catch {
      setError("Terjadi kesalahan. Coba lagi.")
      setStep("camera-on")
    }
  }

  if (faceVerified) {
    return (
      <div style={{ background: "#f0fdf4", border: "0.5px solid #bbf7d0", color: "#16a34a", borderRadius: 8, padding: "10px 12px", fontSize: 13 }}>
        ✅ Wajah sudah terverifikasi. Kamu bisa mengirim transfer wallet.
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 420 }}>
      <p style={{ fontSize: 13, color: "#666" }}>
        Verifikasi wajah wajib diselesaikan sebelum bisa mengirim transfer saldo ke user lain.
        Ini pakai kamera untuk face match + cek kedipan mata (memastikan bukan foto statis).
      </p>

      {error && (
        <div style={{ background: "#fef2f2", border: "0.5px solid #fecaca", color: "#dc2626", fontSize: 13, borderRadius: 8, padding: "10px 12px" }}>
          {error}
        </div>
      )}

      {step !== "idle" && (
        <video ref={videoRef} muted playsInline style={{ width: "100%", maxWidth: 320, borderRadius: 8, background: "#000" }} />
      )}

      {step === "verify-open" && <p style={{ fontSize: 13 }}>Lihat ke kamera, jangan berkedip dulu...</p>}
      {step === "verify-blink" && <p style={{ fontSize: 13, fontWeight: 600 }}>Sekarang berkedip! 👁️</p>}
      {step === "verifying" && <p style={{ fontSize: 13 }}>Memverifikasi...</p>}

      {step === "idle" && (
        <button className="btn-primary" onClick={startCamera}>
          Aktifkan Kamera
        </button>
      )}

      {step === "camera-on" && (
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-primary" onClick={handleEnroll}>
            Daftarkan Wajah
          </button>
          {hasEnrollment && (
            <button className="btn-primary" onClick={handleVerify}>
              Verifikasi Sekarang
            </button>
          )}
        </div>
      )}
    </div>
  )
}
