-- AlterTable
ALTER TABLE "Contribution" ADD COLUMN     "nextPaymentAmount" DOUBLE PRECISION,
ADD COLUMN     "nextPaymentDate" TIMESTAMP(3);
