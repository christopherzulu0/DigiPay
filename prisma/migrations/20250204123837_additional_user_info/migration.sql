/*
  Warnings:

  - You are about to drop the column `nrcPassportImage` on the `User` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "User_nrcPassportNumber_key";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "nrcPassportImage",
ADD COLUMN     "nrcBackImage" TEXT,
ADD COLUMN     "nrcFrontImage" TEXT,
ADD COLUMN     "nrcPdfDocument" TEXT;
