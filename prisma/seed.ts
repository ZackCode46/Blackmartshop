/**
 * Recovery seed — 4 akun SELLER + produk pakai foto yang sudah ada di
 * folder public/ (foto-fotonya selamat, cuma baris database yang ke-reset).
 *
 * Jalankan:
 *   npx tsx prisma/seed.ts
 *
 * Semua akun seller di bawah pakai password: "seller123"
 * (WAJIB diganti lewat halaman akun masing-masing setelah login pertama —
 * ini cuma buat isi data awal, jangan dipakai permanen).
 */
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

const SELLERS = [
  { name: "Zacky Electronics", email: "seller1@blackmartshop.local", storeName: "Zacky Electronics" },
  { name: "IoT Corner", email: "seller2@blackmartshop.local", storeName: "IoT Corner" },
  { name: "Komponen Jaya", email: "seller3@blackmartshop.local", storeName: "Komponen Jaya" },
  { name: "Mikro Store", email: "seller4@blackmartshop.local", storeName: "Mikro Store" },
]

// image: path file yang sudah ada di /public (dipakai langsung sebagai src, tanpa /public prefix)
const PRODUCTS_BY_SELLER = [
  [
    { name: "ESP32 DevKit V1", price: 65000, stock: 50, image: "/esp32.jpg", description: "Mikrokontroller WiFi + Bluetooth, cocok untuk proyek IoT." },
    { name: "ESP32-WROOM-32", price: 70000, stock: 40, image: "/esp32wroom.jpg", description: "Modul ESP32 varian WROOM, dual-core, WiFi+BT." },
    { name: "ESP32-C3 Mini", price: 58000, stock: 35, image: "/esp32c3mini.jpg", description: "ESP32-C3 RISC-V single core, ukuran mini." },
    { name: "ESP32 FireBeetle", price: 95000, stock: 20, image: "/Esp32Firebeetle.jpg", description: "Board ESP32 low-power dari DFRobot, cocok battery-powered project." },
  ],
  [
    { name: "Arduino Uno R3", price: 120000, stock: 30, image: "/arduinouno.jpg", description: "Board mikrokontroller paling populer untuk pemula." },
    { name: "Arduino (Generic Clone)", price: 85000, stock: 25, image: "/arduino.jpg", description: "Board kompatibel Arduino Uno, harga lebih terjangkau." },
    { name: "STM32 Blue Pill", price: 45000, stock: 40, image: "/stm32.jpg", description: "Board STM32F103, ARM Cortex-M3, performa tinggi harga murah." },
    { name: "Raspberry Pi Pico", price: 55000, stock: 45, image: "/rapsberrypi2040.jpg", description: "Mikrokontroller dual-core RP2040, murah dan bertenaga." },
  ],
  [
    { name: "LED 5mm Merah (10 pcs)", price: 5000, stock: 200, image: "/ledmerah.jpg", description: "LED indikator standar 5mm warna merah." },
    { name: "LED 5mm Hijau (10 pcs)", price: 5000, stock: 200, image: "/ledhijau.jpg", description: "LED indikator standar 5mm warna hijau." },
    { name: "LED 5mm Kuning (10 pcs)", price: 5000, stock: 200, image: "/ledkuning.jpg", description: "LED indikator standar 5mm warna kuning." },
    { name: "LCD 16x2 I2C", price: 35000, stock: 30, image: "/lcdi2c.jpg", description: "LCD karakter 16x2 dengan modul I2C, hemat pin." },
  ],
  [
    { name: "Socket Baterai Lithium 2P", price: 8000, stock: 100, image: "/socketbaterailithium2P.jpg", description: "Holder baterai lithium 2 slot untuk proyek portable." },
  ],
]

async function main() {
  for (let i = 0; i < SELLERS.length; i++) {
    const s = SELLERS[i]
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

    const products = PRODUCTS_BY_SELLER[i] || []
    for (const p of products) {
      await prisma.product.create({ data: { ...p, sellerId: seller.id } })
    }

    console.log(`✅ ${s.email} (password: seller123) — ${products.length} produk`)
  }

  console.log("\nSelesai. Login pakai salah satu email di atas + password seller123, lalu ganti passwordnya.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
