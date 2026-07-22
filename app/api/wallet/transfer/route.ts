import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import type { Prisma } from "@prisma/client"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const body = await req.json().catch(() => ({}))
  const receiverEmail = String(body.receiverEmail || "").trim().toLowerCase()
  const amount = Number(body.amount)
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 200) : null

  if (!receiverEmail || !Number.isInteger(amount) || amount <= 0) {
    return NextResponse.json(
      { error: "Email penerima dan jumlah transfer wajib valid" },
      { status: 400 }
    )
  }

  const sender = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!sender?.faceVerifiedAt) {
    return NextResponse.json(
      { error: "Verifikasi wajah dulu sebelum bisa transfer" },
      { status: 403 }
    )
  }

  if (sender.email.toLowerCase() === receiverEmail) {
    return NextResponse.json({ error: "Tidak bisa transfer ke diri sendiri" }, { status: 400 })
  }

  if (sender.walletBalance < amount) {
    return NextResponse.json({ error: "Saldo tidak cukup" }, { status: 400 })
  }

  const receiver = await prisma.user.findUnique({ where: { email: receiverEmail } })
  if (!receiver) {
    return NextResponse.json({ error: "Penerima tidak ditemukan" }, { status: 404 })
  }
  if (!receiver.faceVerifiedAt) {
    return NextResponse.json(
      { error: "Akun penerima belum terverifikasi wajah, belum bisa menerima transfer" },
      { status: 400 }
    )
  }

  try {
    const transfer = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Re-check balance inside the transaction to avoid a race between two
      // concurrent transfers draining the same account below zero.
      const freshSender = await tx.user.findUnique({ where: { id: sender.id } })
      if (!freshSender || freshSender.walletBalance < amount) {
        throw new Error("INSUFFICIENT_BALANCE")
      }

      await tx.user.update({
        where: { id: sender.id },
        data: { walletBalance: { decrement: amount } },
      })
      await tx.user.update({
        where: { id: receiver.id },
        data: { walletBalance: { increment: amount } },
      })

      return tx.transfer.create({
        data: {
          senderId: sender.id,
          receiverId: receiver.id,
          amount,
          note,
          status: "SUCCESS",
        },
      })
    })

    return NextResponse.json({ ok: true, transferId: transfer.id })
  } catch (err) {
    if (err instanceof Error && err.message === "INSUFFICIENT_BALANCE") {
      return NextResponse.json({ error: "Saldo tidak cukup" }, { status: 400 })
    }
    console.error("TRANSFER_ERROR", err)
    return NextResponse.json({ error: "Transfer gagal, coba lagi" }, { status: 500 })
  }
}
