-- CreateEnum
CREATE TYPE "SellerStatus" AS ENUM ('NONE', 'PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "User"
  ADD COLUMN "sellerStatus" "SellerStatus" NOT NULL DEFAULT 'NONE',
  ADD COLUMN "storeName" TEXT,
  ADD COLUMN "storeDescription" TEXT,
  ADD COLUMN "idPhotoPath" TEXT,
  ADD COLUMN "selfiePhotoPath" TEXT,
  ADD COLUMN "sellerNote" TEXT,
  ADD COLUMN "sellerAppliedAt" TIMESTAMP(3),
  ADD COLUMN "sellerReviewedAt" TIMESTAMP(3);
