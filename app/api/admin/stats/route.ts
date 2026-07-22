import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const [
    totalUsers,
    totalBuyers,
    totalSellers,
    totalCs,
    pendingSellerApps,
    totalProducts,
    totalOrders,
    paidOrders,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "BUYER" } }),
    prisma.user.count({ where: { role: "SELLER" } }),
    prisma.user.count({ where: { role: "CS" } }),
    prisma.user.count({ where: { sellerStatus: "PENDING" } }),
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.findMany({ where: { paymentStatus: "PAID" }, select: { total: true } }),
  ])

  const revenue = paidOrders.reduce((sum: number, o: { total: number }) => sum + o.total, 0)

  return NextResponse.json({
    totalUsers,
    totalBuyers,
    totalSellers,
    totalCs,
    pendingSellerApps,
    totalProducts,
    totalOrders,
    revenue,
  })
}
