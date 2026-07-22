import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const applications = await prisma.user.findMany({
    where: { sellerStatus: { in: ["PENDING", "REJECTED"] } },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      address: true,
      storeName: true,
      storeDescription: true,
      sellerStatus: true,
      sellerNote: true,
      sellerAppliedAt: true,
      idPhotoPath: true,
      selfiePhotoPath: true,
    },
    orderBy: { sellerAppliedAt: "desc" },
  })

  return NextResponse.json({ applications })
}
