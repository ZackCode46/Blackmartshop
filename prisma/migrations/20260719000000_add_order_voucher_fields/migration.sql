-- AlterTable
ALTER TABLE "Order"
  ADD COLUMN "voucherCode" TEXT,
  ADD COLUMN "discountAmount" INTEGER NOT NULL DEFAULT 0;
