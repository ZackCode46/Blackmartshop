import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { OrderStatus, PaymentStatus, Prisma } from "@prisma/client"

const VALID_STATUS = Object.values(OrderStatus)

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const status = body.status as OrderStatus

  if (!VALID_STATUS.includes(status)) {
    return NextResponse.json({ error: "Status tidak valid" }, { status: 400 })
  }

  const order = await prisma.order.findUnique({ where: { id } })
  if (!order) {
    return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 })
  }

  const data: Prisma.OrderUpdateInput = { status }
  // Manual payment methods (COD/transfer bank) get confirmed by admin —
  // marking PAID here also flips paymentStatus. QRIS stays driven by the
  // Xendit webhook instead.
  if (status === OrderStatus.PAID && order.paymentMethod !== "QRIS") {
    data.paymentStatus = PaymentStatus.PAID
  }

  const updated = await prisma.order.update({ where: { id }, data })
  return NextResponse.json({ order: updated })
}
