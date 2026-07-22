import { Xendit } from "xendit-node"

if (!process.env.XENDIT_SECRET_KEY) {
  console.warn("XENDIT_SECRET_KEY belum di-set di .env — pembayaran QRIS akan gagal")
}

const xendit = new Xendit({ secretKey: process.env.XENDIT_SECRET_KEY || "" })
const { Invoice } = xendit

export function makeOrderExternalId(orderId: string) {
  return `order-${orderId}-${Date.now()}`
}

export async function createXenditInvoice(params: {
  externalId: string
  amount: number
  payerEmail: string
  description: string
}) {
  return Invoice.createInvoice({
    data: {
      externalId: params.externalId,
      amount: params.amount,
      payerEmail: params.payerEmail,
      description: params.description,
      currency: "IDR",
      // QRIS sudah otomatis tersedia sebagai salah satu opsi bayar di
      // halaman invoice Xendit, tidak perlu request channel terpisah.
      successRedirectUrl: `${process.env.NEXTAUTH_URL}/account?tab=orders`,
      failureRedirectUrl: `${process.env.NEXTAUTH_URL}/checkout`,
    },
  })
}
