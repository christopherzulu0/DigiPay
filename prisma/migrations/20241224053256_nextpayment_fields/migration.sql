/*
  Warnings:

  - You are about to drop the column `nextPayment` on the `Contribution` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Contribution" DROP COLUMN "nextPayment",
ADD COLUMN     "nextPaymentAmount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "nextPaymentDate" TIMESTAMP(3);
