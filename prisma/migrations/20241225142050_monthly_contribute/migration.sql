-- AlterTable
ALTER TABLE "Contribution" ADD COLUMN     "remainingAmount" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "ContributionAllocation" (
    "id" SERIAL NOT NULL,
    "contributionId" INTEGER NOT NULL,
    "month" TIMESTAMP(3) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "ContributionAllocation_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ContributionAllocation" ADD CONSTRAINT "ContributionAllocation_contributionId_fkey" FOREIGN KEY ("contributionId") REFERENCES "Contribution"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
