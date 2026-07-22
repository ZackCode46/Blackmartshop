import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { walletBalance: true, faceVerifiedAt: true },
  })

  const sent = await prisma.transfer.findMany({
    where: { senderId: session.user.id },
    include: { receiver: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  })
  const received = await prisma.transfer.findMany({
    where: { receiverId: session.user.id },
    include: { sender: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  })

  type TransferWithReceiver = (typeof sent)[number]
  type TransferWithSender = (typeof received)[number]

  const history = [
    ...sent.map((t: TransferWithReceiver) => ({
      id: t.id,
      direction: "OUT" as const,
      amount: t.amount,
      note: t.note,
      counterparty: t.receiver.name || t.receiver.email,
      createdAt: t.createdAt,
    })),
    ...received.map((t: TransferWithSender) => ({
      id: t.id,
      direction: "IN" as const,
      amount: t.amount,
      note: t.note,
      counterparty: t.sender.name || t.sender.email,
      createdAt: t.createdAt,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

  return NextResponse.json({
    balance: user?.walletBalance ?? 0,
    faceVerified: !!user?.faceVerifiedAt,
    history,
  })
}
