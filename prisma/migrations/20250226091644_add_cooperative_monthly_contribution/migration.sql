/*
  Warnings:

  - You are about to drop the `GlobalSetting` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterTable
ALTER TABLE "cooperatives" ALTER COLUMN "monthlyContribution" SET DEFAULT 0;

-- DropTable
DROP TABLE "GlobalSetting";
