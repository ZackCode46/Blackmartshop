import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { createXenditInvoice, makeOrderExternalId } from "@/lib/xendit"
import type { Prisma } from "@prisma/client"

const VALID_METHODS = ["COD", "BANK_TRANSFER", "QRIS"] as const

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Harus login dulu" }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  if (!body) {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 })
  }

  const items = Array.isArray(body.items) ? body.items : []
  const address = typeof body.address === "string" ? body.address.trim() : ""
  const phone = typeof body.phone === "string" ? body.phone.trim() : ""
  const paymentMethod = body.paymentMethod

  if (!address || !phone) {
    return NextResponse.json({ error: "Alamat dan no. HP wajib diisi" }, { status: 400 })
  }
  if (!VALID_METHODS.includes(paymentMethod)) {
    return NextResponse.json({ error: "Metode pembayaran tidak valid" }, { status: 400 })
  }
  if (items.length === 0) {
    return NextResponse.json({ error: "Keranjang kosong" }, { status: 400 })
  }

  const ids = items.map((i: { id: string }) => String(i.id))
  const products = await prisma.product.findMany({ where: { id: { in: ids } } })
  type ProductRow = (typeof products)[number]
  const productMap = new Map(products.map((p: ProductRow) => [p.id, p]))

  // Harga & stok selalu dihitung ulang dari DB, jangan percaya angka dari
  // client — bisa dimanipulasi lewat devtools kalau tidak divalidasi ulang.
  let total = 0
  const orderItemsData: { productId: string; qty: number; price: number }[] = []

  for (const raw of items) {
    const qty = Number(raw.quantity) || 0
    const product = productMap.get(String(raw.id))

    if (!product || qty <= 0) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 400 })
    }
    if (product.stock < qty) {
      return NextResponse.json({ error: `Stok "${product.name}" tidak cukup` }, { status: 400 })
    }

    total += product.price * qty
    orderItemsData.push({ productId: product.id, qty, price: product.price })
  }

  // Voucher juga selalu dicek ulang dari DB & nilai diskonnya diambil dari
  // sana — jangan pernah percaya nominal diskon yang dikirim client.
  const rawVoucherCode = typeof body.voucherCode === "string" ? body.voucherCode.trim().toUpperCase() : ""
  let voucherCode: string | null = null
  let discountAmount = 0

  if (rawVoucherCode) {
    const voucher = await prisma.voucher.findUnique({ where: { code: rawVoucherCode } })
    if (!voucher || !voucher.active) {
      return NextResponse.json({ error: "Voucher tidak valid atau sudah tidak aktif" }, { status: 400 })
    }
    // Cap the discount so the payable total never drops to zero/negative —
    // Xendit invoices need a positive amount.
    discountAmount = Math.min(voucher.discount, total - 1)
    if (discountAmount > 0) {
      voucherCode = voucher.code
      total -= discountAmount
    }
  }

  const order = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const created = await tx.order.create({
      data: {
        userId: session.user.id,
        total,
        paymentMethod,
        address,
        phone,
        voucherCode,
        discountAmount,
        items: { create: orderItemsData },
      },
      include: { items: true },
    })

    for (const item of orderItemsData) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.qty } },
      })
    }

    return created
  })

  // COD & transfer bank manual tidak butuh invoice online — CS konfirmasi
  // manual. QRIS lewat Xendit untuk pembayaran instan.
  if (paymentMethod === "QRIS") {
    try {
      const externalId = makeOrderExternalId(order.id)
      const invoice = await createXenditInvoice({
        externalId,
        amount: total,
        payerEmail: session.user.email!,
        description: `Pembayaran order ${order.id} - Blackmart Shop`,
      })

      await prisma.order.update({
        where: { id: order.id },
        data: { externalId, invoiceUrl: (invoice as any).invoiceUrl },
      })

      return NextResponse.json(
        { order, invoiceUrl: (invoice as any).invoiceUrl },
        { status: 201 }
      )
    } catch (err) {
      console.error("XENDIT_INVOICE_ERROR", err)
      return NextResponse.json(
        { error: "Order tersimpan tapi gagal membuat invoice QRIS. Hubungi CS." },
        { status: 502 }
      )
    }
  }

  return NextResponse.json({ order }, { status: 201 })
}
