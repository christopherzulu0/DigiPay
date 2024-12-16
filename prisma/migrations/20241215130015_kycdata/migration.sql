/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `KYC` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[idNumber]` on the table `KYC` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `annualIncome` to the `KYC` table without a default value. This is not possible if the table is not empty.
  - Added the required column `dateOfBirth` to the `KYC` table without a default value. This is not possible if the table is not empty.
  - Added the required column `employmentStatus` to the `KYC` table without a default value. This is not possible if the table is not empty.
  - Added the required column `idImage` to the `KYC` table without a default value. This is not possible if the table is not empty.
  - Added the required column `idNumber` to the `KYC` table without a default value. This is not possible if the table is not empty.
  - Added the required column `idType` to the `KYC` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `KYC` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "KYC" ADD COLUMN     "additionalIncomeSources" JSONB,
ADD COLUMN     "annualIncome" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "bankStatements" TEXT[],
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "dateOfBirth" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "employerName" TEXT,
ADD COLUMN     "employmentDuration" TEXT,
ADD COLUMN     "employmentStatus" TEXT NOT NULL,
ADD COLUMN     "idImage" TEXT NOT NULL,
ADD COLUMN     "idNumber" TEXT NOT NULL,
ADD COLUMN     "idType" TEXT NOT NULL,
ADD COLUMN     "payslips" TEXT[],
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- CreateIndex
CREATE UNIQUE INDEX "KYC_userId_key" ON "KYC"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "KYC_idNumber_key" ON "KYC"("idNumber");
