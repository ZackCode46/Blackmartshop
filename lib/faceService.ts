const BASE_URL = process.env.FACE_SERVICE_URL
const API_KEY = process.env.FACE_SERVICE_API_KEY

class FaceServiceError extends Error {
  status: number
  constructor(message: string, status = 502) {
    super(message)
    this.status = status
  }
}

function assertConfigured() {
  if (!BASE_URL || !API_KEY) {
    throw new FaceServiceError(
      "Face service belum dikonfigurasi (FACE_SERVICE_URL / FACE_SERVICE_API_KEY kosong)",
      500
    )
  }
}

export async function enrollFace(imageBase64: string): Promise<number[]> {
  assertConfigured()
  const res = await fetch(`${BASE_URL}/enroll`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": API_KEY! },
    body: JSON.stringify({ image: imageBase64 }),
  })

  if (!res.ok) {
    const detail = await res.json().catch(() => ({}))
    throw new FaceServiceError(detail?.detail || "Gagal memproses wajah", res.status)
  }

  const data = await res.json()
  return data.embedding
}

export async function verifyFace(params: {
  imageOpen: string
  imageBlink: string
  referenceEmbedding: number[]
}): Promise<{ match: boolean; livenessPassed: boolean; distance: number }> {
  assertConfigured()
  const res = await fetch(`${BASE_URL}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": API_KEY! },
    body: JSON.stringify({
      image_open: params.imageOpen,
      image_blink: params.imageBlink,
      reference_embedding: params.referenceEmbedding,
    }),
  })

  if (!res.ok) {
    const detail = await res.json().catch(() => ({}))
    throw new FaceServiceError(detail?.detail || "Gagal verifikasi wajah", res.status)
  }

  const data = await res.json()
  return { match: data.match, livenessPassed: data.liveness_passed, distance: data.distance }
}

export { FaceServiceError }
