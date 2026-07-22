import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// Dipanggil server Xendit, bukan browser user — tidak ada session/cookie,
// jadi otentikasinya pakai x-callback-token dari header, dicocokkan dengan
// token yang di-set di dashboard Xendit (Settings > Webhooks).
function isValidCallback(req: Request) {
  const token = req.headers.get("x-callback-token")
  return !!token && token === process.env.XENDIT_CALLBACK_TOKEN
}

export async function POST(req: Request) {

  if (!isValidCallback(req)) {
    return NextResponse.json({ error: "Invalid callback token" }, { status: 401 })
  }

  try {

    const body = await req.json()

    const {
      external_id,
      status
    } = body

    if (status === "PAID") {

      await prisma.order.update({
        where: {
          externalId: external_id
        },
        data: {
          paymentStatus: "PAID",
          status: "PAID"
        }
      })

    } else if (status === "EXPIRED" || status === "FAILED") {

      const order = await prisma.order.findUnique({
        where: { externalId: external_id },
        include: { items: true },
      })

      if (order && order.paymentStatus !== "FAILED") {
        await prisma.$transaction([
          prisma.order.update({
            where: { externalId: external_id },
            data: {
              paymentStatus: "FAILED",
              status: "CANCELLED",
            },
          }),
          // Stock was decremented when the order was placed — give it back
          // since the payment never went through.
          ...order.items.map((item) =>
            prisma.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.qty } },
            })
          ),
        ])
      }

    }

    return NextResponse.json({
      received: true
    })

  } catch (error) {

    console.error(error)

    return NextResponse.json({
      success: false
    })

  }

}