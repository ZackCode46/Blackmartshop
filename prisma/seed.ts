/**
 * Seed gabungan — semua kategori produk dari seedData.ts,
 * dibagi rata ke 4 akun seller. Password semua seller: "seller123"
 * (WAJIB diganti lewat halaman akun masing-masing setelah login pertama).
 *
 * Jalankan dari ROOT project:
 *   npx prisma db seed
 */
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"
import {
  ALL_PRODUCTS,
  SeedProduct,
} from "./seedData"

const prisma = new PrismaClient()

const SELLERS = [
  { name: "Zacky Electronics", email: "seller1@blackmartshop.local", storeName: "Zacky Electronics" },
  { name: "IoT Corner", email: "seller2@blackmartshop.local", storeName: "IoT Corner" },
  { name: "Komponen Jaya", email: "seller3@blackmartshop.local", storeName: "Komponen Jaya" },
  { name: "Mikro Store", email: "seller4@blackmartshop.local", storeName: "Mikro Store" },
]

async function main() {
  // 1. Buat/pastikan 4 akun seller ada
  const sellerIds: string[] = []
  for (const s of SELLERS) {
    const hashed = await bcrypt.hash("seller123", 12)
    const seller = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        email: s.email,
        name: s.name,
        password: hashed,
        role: "SELLER",
        sellerStatus: "APPROVED",
        storeName: s.storeName,
      },
    })
    sellerIds.push(seller.id)
    console.log(`✅ Seller siap: ${s.email}`)
  }

  // 2. Masukkan semua produk, dibagi rata ke 4 seller (round-robin)
  let successCount = 0
  let failCount = 0

  for (let i = 0; i < ALL_PRODUCTS.length; i++) {
    const p = ALL_PRODUCTS[i]
    const sellerId = sellerIds[i % sellerIds.length]

    try {
      await prisma.product.create({
        data: {
          name: p.name,
          price: p.price,
          stock: p.stock,
          description: p.description,
          image: p.image, // undefined -> frontend fallback ke placeholder.jpg
          sellerId,
        },
      })
      successCount++
    } catch (err) {
      failCount++
      console.error(`❌ Gagal insert "${p.name}":`, err)
    }
  }

  console.log(`\n=== SELESAI ===`)
  console.log(`Total produk di seedData: ${ALL_PRODUCTS.length}`)
  console.log(`Berhasil masuk: ${successCount}`)
  console.log(`Gagal: ${failCount}`)
  console.log(`\nLogin pakai salah satu email seller di atas + password seller123.`)
}

main()
  .catch((e) => {
    console.error("SEED GAGAL TOTAL:", e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())