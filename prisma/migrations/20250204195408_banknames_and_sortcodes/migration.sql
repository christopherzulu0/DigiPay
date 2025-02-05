/*
  Warnings:

  - You are about to drop the column `bankName` on the `BankAccount` table. All the data in the column will be lost.
  - You are about to drop the column `sortCode` on the `BankAccount` table. All the data in the column will be lost.
  - Added the required column `bankId` to the `BankAccount` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Bank" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "sortCode" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Bank_pkey" PRIMARY KEY ("id")
);

-- First add bankId as nullable
ALTER TABLE "BankAccount" ADD COLUMN "bankId" INTEGER;

-- Create banks from existing accounts
INSERT INTO "Bank" ("name", "sortCode", "isActive", "updatedAt")
SELECT DISTINCT "bankName", "sortCode", true, CURRENT_TIMESTAMP
FROM "BankAccount";

-- Update bank accounts with their bank IDs
UPDATE "BankAccount" ba
SET "bankId" = b.id
FROM "Bank" b
WHERE b.name = ba."bankName" AND b."sortCode" = ba."sortCode";

-- Now make bankId required
ALTER TABLE "BankAccount" 
    ALTER COLUMN "bankId" SET NOT NULL,
    DROP COLUMN "bankName",
    DROP COLUMN "sortCode";

-- CreateIndex
CREATE UNIQUE INDEX "Bank_name_sortCode_key" ON "Bank"("name", "sortCode");

-- AddForeignKey
ALTER TABLE "BankAccount" ADD CONSTRAINT "BankAccount_bankId_fkey" FOREIGN KEY ("bankId") REFERENCES "Bank"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
