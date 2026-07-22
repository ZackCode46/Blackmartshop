import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { saveProductImage, UploadError } from "@/lib/upload"

async function requireSeller() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  if (session.user.role !== "SELLER" && session.user.role !== "ADMIN") return null
  return session
}

export async function GET() {
  const session = await requireSeller()
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const products = await prisma.product.findMany({
    where: { sellerId: session.user.id },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({ products })
}

export async function POST(req: Request) {
  const session = await requireSeller()
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const form = await req.formData()
    const name = String(form.get("name") || "").trim()
    const price = Number(form.get("price"))
    const stock = Number(form.get("stock"))
    const type = String(form.get("type") || "BARU")
    const description = String(form.get("description") || "").trim()
    const image = form.get("image")

    if (!name || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { error: "Nama, harga, dan stok wajib diisi dengan benar" },
        { status: 400 }
      )
    }
    if (type !== "BARU" && type !== "BEKAS") {
      return NextResponse.json({ error: "Kondisi produk tidak valid" }, { status: 400 })
    }

    let imageUrl: string | null = null
    if (image instanceof File && image.size > 0) {
      imageUrl = await saveProductImage(session.user.id, image)
    }

    const product = await prisma.product.create({
      data: {
        name,
        price: Math.round(price),
        stock,
        type,
        description: description || null,
        image: imageUrl,
        sellerId: session.user.id,
      },
    })

    return NextResponse.json({ product }, { status: 201 })
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ error: err.message }, { status: 400 })
    }
    console.error("PRODUCT_CREATE_ERROR", err)
    return NextResponse.json({ error: "Gagal menambahkan produk" }, { status: 500 })
  }
}
