import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const vouchers = await prisma.voucher.findMany({ orderBy: { code: "asc" } })
  return NextResponse.json({ vouchers })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const code = String(body.code || "").trim().toUpperCase()
  const discount = Number(body.discount)

  if (!code || !Number.isInteger(discount) || discount <= 0) {
    return NextResponse.json(
      { error: "Kode dan nilai diskon (Rp) wajib diisi dengan benar" },
      { status: 400 }
    )
  }

  const existing = await prisma.voucher.findUnique({ where: { code } })
  if (existing) {
    return NextResponse.json({ error: "Kode voucher sudah ada" }, { status: 409 })
  }

  const voucher = await prisma.voucher.create({ data: { code, discount, active: true } })
  return NextResponse.json({ voucher }, { status: 201 })
}
