import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const body = await req.json().catch(() => ({}))
  const code = String(body.code || "").trim().toUpperCase()

  if (!code) {
    return NextResponse.json({ error: "Kode voucher kosong" }, { status: 400 })
  }

  const voucher = await prisma.voucher.findUnique({ where: { code } })
  if (!voucher || !voucher.active) {
    return NextResponse.json({ error: "Voucher tidak valid atau sudah tidak aktif" }, { status: 404 })
  }

  return NextResponse.json({ valid: true, code: voucher.code, discount: voucher.discount })
}
