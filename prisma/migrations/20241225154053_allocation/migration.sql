/*
  Warnings:

  - You are about to drop the column `nextPaymentAmount` on the `Contribution` table. All the data in the column will be lost.
  - You are about to drop the column `nextPaymentDate` on the `Contribution` table. All the data in the column will be lost.
  - You are about to drop the column `tags` on the `Contribution` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Contribution" DROP COLUMN "nextPaymentAmount",
DROP COLUMN "nextPaymentDate",
DROP COLUMN "tags",
ALTER COLUMN "status" SET DEFAULT 'PENDING';
