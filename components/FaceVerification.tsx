"use client"

import { useEffect, useRef, useState } from "react"

type Status = { hasReference: boolean; verified: boolean }

export default function FaceVerification() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [status, setStatus] = useState<Status | null>(null)
  const [cameraOn, setCameraOn] = useState(false)
  const [referenceFile, setReferenceFile] = useState<File | null>(null)
  const [capturing, setCapturing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<{ verified: boolean; reason?: string } | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/face-verify")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null))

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
      setCameraOn(true)
    } catch {
      setError("Tidak bisa mengakses kamera. Izinkan akses kamera di browser.")
    }
  }

  function grabFrame(): Promise<Blob | null> {
    return new Promise((resolve) => {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas) return resolve(null)
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext("2d")
      if (!ctx) return resolve(null)
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.85)
    })
  }

  async function captureAndSubmit() {
    if (status?.hasReference === false && !referenceFile) {
      setError("Upload dulu satu foto wajah yang jelas sebagai referensi")
      return
    }

    setError("")
    setResult(null)
    setCapturing(true)
    setProgress(0)

    const frames: Blob[] = []
    const totalFrames = 10
    for (let i = 0; i < totalFrames; i++) {
      const blob = await grabFrame()
      if (blob) frames.push(blob)
      setProgress(Math.round(((i + 1) / totalFrames) * 100))
      await new Promise((r) => setTimeout(r, 250)) // ~2.5s total — time to blink naturally
    }

    const form = new FormData()
    frames.forEach((blob, i) => form.append("frames", blob, `frame-${i}.jpg`))
    if (referenceFile) form.append("referencePhoto", referenceFile)

    try {
      const res = await fetch("/api/face-verify", { method: "POST", body: form })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Verifikasi gagal")
      } else {
        setResult(data)
        if (data.verified) {
          setStatus((s) => (s ? { ...s, verified: true } : s))
        }
      }
    } catch {
      setError("Gagal menghubungi layanan verifikasi")
    }
    setCapturing(false)
  }

  if (!status) return <p style={{ color: "#888" }}>Memuat...</p>

  if (status.verified) {
    return (
      <div>
        <h2>Verifikasi Wajah</h2>
        <p>✅ Wajah kamu sudah terverifikasi. Fitur transfer saldo sudah aktif.</p>
      </div>
    )
  }

  return (
    <div>
      <h2>Verifikasi Wajah</h2>
      <p style={{ color: "#666", fontSize: 14, marginBottom: 16, maxWidth: 480 }}>
        Verifikasi ini membandingkan wajah kamu (lewat kamera, sambil mendeteksi kedipan mata
        supaya tidak bisa ditipu pakai foto) dengan foto referensi. Wajib untuk mengaktifkan
        fitur transfer saldo.
      </p>

      {error && (
        <div style={{ background: "#fef2f2", border: "0.5px solid #fecaca", color: "#dc2626", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 16, maxWidth: 480 }}>
          {error}
        </div>
      )}

      {result && !result.verified && (
        <div style={{ background: "#fffbeb", border: "0.5px solid #fde68a", color: "#92400e", fontSize: 13, borderRadius: 8, padding: "10px 12px", marginBottom: 16, maxWidth: 480 }}>
          Belum berhasil: {result.reason}. Coba lagi dengan pencahayaan lebih baik.
        </div>
      )}

      {!status.hasReference && (
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, color: "#555", display: "block", marginBottom: 6 }}>
            Upload foto wajah referensi (jelas, tidak buram)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setReferenceFile(e.target.files?.[0] || null)}
          />
        </div>
      )}

      <div style={{ marginBottom: 12 }}>
        {!cameraOn && (
          <button className="btn-primary" onClick={startCamera}>
            Nyalakan Kamera
          </button>
        )}
      </div>

      <video
        ref={videoRef}
        muted
        playsInline
        style={{
          width: 320, height: 240, background: "#111", borderRadius: 12,
          display: cameraOn ? "block" : "none", objectFit: "cover",
        }}
      />
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {cameraOn && (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontSize: 13, color: "#888", marginBottom: 8 }}>
            {capturing ? `Mengambil gambar... berkediplah secara natural (${progress}%)` : "Posisikan wajah di tengah, lalu klik mulai"}
          </p>
          <button className="btn-primary" onClick={captureAndSubmit} disabled={capturing}>
            {capturing ? "Memproses..." : "Mulai Verifikasi"}
          </button>
        </div>
      )}
    </div>
  )
}
