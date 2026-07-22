import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { saveIdDocument, resolveSellerDocumentPath, UploadError } from "@/lib/upload"
import { callFaceVerify } from "@/lib/faceAuthClient"
import { promises as fs } from "fs"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { faceRefPhotoPath: true, selfiePhotoPath: true, faceVerifiedAt: true },
  })

  return NextResponse.json({
    hasReference: !!(user?.faceRefPhotoPath || user?.selfiePhotoPath),
    verified: !!user?.faceVerifiedAt,
  })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { faceRefPhotoPath: true, selfiePhotoPath: true, faceVerifiedAt: true },
  })

  if (user?.faceVerifiedAt) {
    return NextResponse.json({ error: "Akun kamu sudah terverifikasi" }, { status: 400 })
  }

  try {
    const form = await req.formData()
    const referenceUpload = form.get("referencePhoto") // optional, only needed the first time
    const frames = form.getAll("frames").filter((f): f is File => f instanceof File)

    if (frames.length < 5) {
      return NextResponse.json(
        { error: "Minimal 5 frame diperlukan (ambil beberapa foto sambil berkedip)" },
        { status: 400 }
      )
    }

    // Figure out which reference photo to match against: an existing
    // seller-KYC selfie, a previously uploaded face-verification photo, or
    // a fresh one uploaded in this request.
    let refPath = user?.faceRefPhotoPath || user?.selfiePhotoPath || null

    if (!refPath) {
      if (!(referenceUpload instanceof File) || referenceUpload.size === 0) {
        return NextResponse.json(
          { error: "Upload dulu satu foto wajah yang jelas sebagai referensi" },
          { status: 400 }
        )
      }
      refPath = await saveIdDocument(session.user.id, "facereference", referenceUpload)
      await prisma.user.update({
        where: { id: session.user.id },
        data: { faceRefPhotoPath: refPath },
      })
    }

    const referenceBuffer = await fs.readFile(resolveSellerDocumentPath(refPath))
    const frameBuffers = await Promise.all(
      frames.map(async (f) => Buffer.from(await f.arrayBuffer()))
    )

    const result = await callFaceVerify(referenceBuffer, "image/jpeg", frameBuffers)

    if (!result.verified) {
      return NextResponse.json(
        { verified: false, reason: result.reason || "Verifikasi gagal" },
        { status: 200 }
      )
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { faceVerifiedAt: new Date() },
    })

    return NextResponse.json({ verified: true })
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ error: err.message }, { status: 400 })
    }
    console.error("FACE_VERIFY_ERROR", err)
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghubungi layanan verifikasi wajah" },
      { status: 500 }
    )
  }
}
