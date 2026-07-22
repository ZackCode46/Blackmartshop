import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const email = String(body.email || "").trim().toLowerCase()
  const amount = Number(body.amount)

  if (!email || !Number.isInteger(amount) || amount <= 0) {
    return NextResponse.json({ error: "Email dan jumlah wajib valid" }, { status: 400 })
  }

  const target = await prisma.user.findUnique({ where: { email } })
  if (!target) {
    return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 })
  }

  const updated = await prisma.user.update({
    where: { email },
    data: { walletBalance: { increment: amount } },
  })

  return NextResponse.json({ ok: true, balance: updated.walletBalance })
}
