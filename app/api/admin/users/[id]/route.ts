import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { Role } from "@prisma/client"

const VALID_ROLES = Object.values(Role)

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
  const role = body.role as Role

  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: "Role tidak valid" }, { status: 400 })
  }

  if (id === session.user.id && role !== Role.ADMIN) {
    return NextResponse.json(
      { error: "Tidak bisa menurunkan role akun sendiri dari sini" },
      { status: 400 }
    )
  }

  const updated = await prisma.user.update({ where: { id }, data: { role } })
  return NextResponse.json({ ok: true, role: updated.role })
}
