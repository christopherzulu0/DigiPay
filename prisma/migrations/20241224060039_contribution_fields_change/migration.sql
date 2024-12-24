/*
  Warnings:

  - You are about to drop the column `monthlyContribution` on the `Contribution` table. All the data in the column will be lost.
  - You are about to drop the column `remainingBalance` on the `Contribution` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Contribution" DROP COLUMN "monthlyContribution",
DROP COLUMN "remainingBalance",
ALTER COLUMN "nextPaymentAmount" DROP NOT NULL,
ALTER COLUMN "nextPaymentAmount" DROP DEFAULT,
ALTER COLUMN "nextPaymentAmount" SET DATA TYPE DOUBLE PRECISION;
