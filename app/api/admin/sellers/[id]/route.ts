import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const action = body.action as "approve" | "reject"
  const note = typeof body.note === "string" ? body.note.trim() : ""

  if (action !== "approve" && action !== "reject") {
    return NextResponse.json({ error: "Action tidak valid" }, { status: 400 })
  }

  const target = await prisma.user.findUnique({ where: { id } })
  if (!target || target.sellerStatus !== "PENDING") {
    return NextResponse.json({ error: "Pengajuan tidak ditemukan" }, { status: 404 })
  }

  if (action === "approve") {
    await prisma.user.update({
      where: { id },
      data: {
        role: "SELLER",
        sellerStatus: "APPROVED",
        sellerNote: null,
        sellerReviewedAt: new Date(),
      },
    })
  } else {
    if (!note) {
      return NextResponse.json(
        { error: "Alasan penolakan wajib diisi" },
        { status: 400 }
      )
    }
    await prisma.user.update({
      where: { id },
      data: {
        sellerStatus: "REJECTED",
        sellerNote: note,
        sellerReviewedAt: new Date(),
      },
    })
  }

  return NextResponse.json({ ok: true })
}
