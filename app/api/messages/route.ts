import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// GET — ambil semua pesan di room
export async function GET(req: NextRequest) {
  const roomId = req.nextUrl.searchParams.get("roomId")
  if (!roomId) return NextResponse.json([])

  const messages = await prisma.message.findMany({
    where: { roomId },
    orderBy: { createdAt: "asc" },
  })

  return NextResponse.json(messages)
}

// POST — kirim pesan baru
export async function POST(req: NextRequest) {
  const { roomId, from, text } = await req.json()

  const message = await prisma.message.create({
    data: { roomId, from, text },
  })

  return NextResponse.json(message)
}