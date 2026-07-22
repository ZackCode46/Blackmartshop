import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { saveSellerDocument, UploadError } from "@/lib/upload"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  // Already a seller, or has a pending application — nothing to do.
  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, sellerStatus: true },
  })
  if (me?.role === "SELLER" || me?.role === "ADMIN") {
    return NextResponse.json({ error: "Akun ini sudah bisa berjualan" }, { status: 400 })
  }
  if (me?.sellerStatus === "PENDING") {
    return NextResponse.json({ error: "Pengajuan kamu masih diproses" }, { status: 400 })
  }

  try {
    const form = await req.formData()
    const storeName = String(form.get("storeName") || "").trim()
    const storeDescription = String(form.get("storeDescription") || "").trim()
    const phone = String(form.get("phone") || "").trim()
    const address = String(form.get("address") || "").trim()
    const idPhoto = form.get("idPhoto")
    const selfiePhoto = form.get("selfiePhoto")

    if (!storeName || !phone || !address) {
      return NextResponse.json(
        { error: "Nama toko, no. HP, dan alamat wajib diisi" },
        { status: 400 }
      )
    }
    if (!(idPhoto instanceof File) || idPhoto.size === 0) {
      return NextResponse.json({ error: "Foto KTP wajib diunggah" }, { status: 400 })
    }
    if (!(selfiePhoto instanceof File) || selfiePhoto.size === 0) {
      return NextResponse.json({ error: "Foto selfie wajib diunggah" }, { status: 400 })
    }

    const idPhotoPath = await saveSellerDocument(session.user.id, "ktp", idPhoto)
    const selfiePhotoPath = await saveSellerDocument(session.user.id, "selfie", selfiePhoto)

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        storeName,
        storeDescription: storeDescription || null,
        phone,
        address,
        idPhotoPath,
        selfiePhotoPath,
        sellerStatus: "PENDING",
        sellerNote: null,
        sellerAppliedAt: new Date(),
        sellerReviewedAt: null,
      },
    })

    return NextResponse.json({ ok: true, status: "PENDING" })
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ error: err.message }, { status: 400 })
    }
    console.error("SELLER_APPLY_ERROR", err)
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 })
  }
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      role: true,
      sellerStatus: true,
      storeName: true,
      storeDescription: true,
      sellerNote: true,
      sellerAppliedAt: true,
    },
  })

  return NextResponse.json({ ...me })
}
