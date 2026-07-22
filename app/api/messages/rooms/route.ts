import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET() {
  // Ambil semua roomId unik yang ada pesannya
  const rooms = await prisma.message.findMany({
    distinct: ["roomId"],
    select: { roomId: true },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(rooms.map((r: { roomId: string }) => r.roomId))
}