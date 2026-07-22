import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { resolveSellerDocumentPath, UploadError } from "@/lib/upload"
import { promises as fs } from "fs"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const { path: pathSegments } = await params
  if (!pathSegments || pathSegments.length < 2) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const ownerId = pathSegments[0]
  const isOwner = ownerId === session.user.id
  const isAdmin = session.user.role === "ADMIN"

  if (!isOwner && !isAdmin) {
    // Don't distinguish "not found" from "forbidden" — no need to confirm
    // whether a given user ID even applied as a seller.
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const relativePath = pathSegments.join("/")
    const fullPath = resolveSellerDocumentPath(relativePath)
    const buffer = await fs.readFile(fullPath)

    const ext = fullPath.split(".").pop()?.toLowerCase()
    const contentType =
      ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg"

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
      },
    })
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 })
    }
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
}
