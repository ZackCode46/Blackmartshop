-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'BUYER', 'SELLER', 'CS');

-- AlterTable: convert User.role from String to Role enum, keep existing values
ALTER TABLE "User"
  ALTER COLUMN "role" DROP DEFAULT,
  ALTER COLUMN "role" TYPE "Role" USING (
    CASE
      WHEN "role" IN ('ADMIN', 'BUYER', 'SELLER', 'CS') THEN "role"::"Role"
      ELSE 'BUYER'::"Role"
    END
  ),
  ALTER COLUMN "role" SET DEFAULT 'BUYER';

-- AlterTable: add password column for credentials login (nullable — OAuth users have none)
ALTER TABLE "User" ADD COLUMN "password" TEXT;
