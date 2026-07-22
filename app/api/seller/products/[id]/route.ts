import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { Prisma } from "@prisma/client"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const { id } = await params
  const product = await prisma.product.findUnique({ where: { id } })
  if (!product) {
    return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 })
  }
  if (product.sellerId !== session.user.id && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const data: Prisma.ProductUpdateInput = {}

  if (body.name !== undefined) data.name = String(body.name).trim()
  if (body.price !== undefined) data.price = Math.round(Number(body.price))
  if (body.stock !== undefined) data.stock = Math.round(Number(body.stock))
  if (body.description !== undefined) data.description = String(body.description).trim() || null
  if (body.type === "BARU" || body.type === "BEKAS") {
    data.type = body.type
  }

  const updated = await prisma.product.update({ where: { id }, data })
  return NextResponse.json({ product: updated })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const { id } = await params
  const product = await prisma.product.findUnique({ where: { id } })
  if (!product) {
    return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 })
  }
  if (product.sellerId !== session.user.id && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  // Products already referenced by an OrderItem can't be hard-deleted
  // (would break order history) — zero out the stock instead so it just
  // disappears from listings.
  const hasOrders = await prisma.orderItem.findFirst({ where: { productId: id } })
  if (hasOrders) {
    await prisma.product.update({ where: { id }, data: { stock: 0 } })
    return NextResponse.json({ ok: true, hidden: true })
  }

  await prisma.product.delete({ where: { id } })
  return NextResponse.json({ ok: true, hidden: false })
}
