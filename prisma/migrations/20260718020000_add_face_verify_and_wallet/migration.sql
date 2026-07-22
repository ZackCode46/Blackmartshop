-- AlterTable
ALTER TABLE "User"
  ADD COLUMN "faceRefPhotoPath" TEXT,
  ADD COLUMN "faceVerifiedAt" TIMESTAMP(3),
  ADD COLUMN "walletBalance" INTEGER NOT NULL DEFAULT 0;

-- CreateEnum
CREATE TYPE "TransferStatus" AS ENUM ('SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "Transfer" (
    "id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "note" TEXT,
    "senderId" TEXT NOT NULL,
    "receiverId" TEXT NOT NULL,
    "status" "TransferStatus" NOT NULL DEFAULT 'SUCCESS',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Transfer_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Transfer_senderId_idx" ON "Transfer"("senderId");
CREATE INDEX "Transfer_receiverId_idx" ON "Transfer"("receiverId");

ALTER TABLE "Transfer" ADD CONSTRAINT "Transfer_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Transfer" ADD CONSTRAINT "Transfer_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
