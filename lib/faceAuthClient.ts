const SERVICE_URL = process.env.FACE_AUTH_SERVICE_URL || "http://127.0.0.1:8001"
const SERVICE_KEY = process.env.FACE_AUTH_SERVICE_KEY || ""

export interface FaceVerifyResult {
  face_found_in_reference: boolean
  face_found_in_frames: boolean
  blink_detected: boolean
  face_match: boolean
  distance: number | null
  verified: boolean
  reason: string | null
}

export async function callFaceVerify(
  referenceBuffer: Buffer,
  referenceMime: string,
  frameBuffers: Buffer[]
): Promise<FaceVerifyResult> {
  if (!SERVICE_KEY) {
    throw new Error("FACE_AUTH_SERVICE_KEY belum diset di .env")
  }

  const form = new FormData()
  form.append("reference", new Blob([new Uint8Array(referenceBuffer)], { type: referenceMime }), "reference.jpg")
  frameBuffers.forEach((buf, i) => {
    form.append("frames", new Blob([new Uint8Array(buf)], { type: "image/jpeg" }), `frame-${i}.jpg`)
  })

  const res = await fetch(`${SERVICE_URL}/verify`, {
    method: "POST",
    headers: { "X-Service-Key": SERVICE_KEY },
    body: form,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`Face auth service error (${res.status}): ${text}`)
  }

  return res.json()
}
