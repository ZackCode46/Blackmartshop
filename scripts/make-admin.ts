// Usage: npx tsx scripts/make-admin.ts your@email.com
// Promotes an already-registered account to ADMIN. There is no admin
// signup in the app on purpose — this is the only way to create one,
// so only someone with direct access to the server/DB can do it.

import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const email = process.argv[2]
  if (!email) {
    console.error("Usage: npx tsx scripts/make-admin.ts your@email.com")
    process.exit(1)
  }

  const user = await prisma.user.update({
    where: { email: email.toLowerCase().trim() },
    data: { role: "ADMIN" },
  })

  console.log(`✅ ${user.email} is now ADMIN`)
}

main()
  .catch((err) => {
    console.error("Failed:", err.message)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
