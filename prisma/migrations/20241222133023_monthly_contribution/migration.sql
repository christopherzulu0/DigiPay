-- AlterTable
ALTER TABLE "Contribution" ADD COLUMN     "monthlyContribution" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "remainingBalance" DOUBLE PRECISION NOT NULL DEFAULT 0;
