/*
  Warnings:

  - You are about to drop the column `amountRequested` on the `LoanApplication` table. All the data in the column will be lost.
  - You are about to drop the column `incomeProof` on the `LoanApplication` table. All the data in the column will be lost.
  - You are about to drop the column `repaymentPeriod` on the `LoanApplication` table. All the data in the column will be lost.
  - Added the required column `amount` to the `LoanApplication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `duration` to the `LoanApplication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `loanType` to the `LoanApplication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `purpose` to the `LoanApplication` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "LoanApplication" DROP CONSTRAINT "LoanApplication_creditRatingId_fkey";

-- AlterTable
ALTER TABLE "LoanApplication" DROP COLUMN "amountRequested",
DROP COLUMN "incomeProof",
DROP COLUMN "repaymentPeriod",
ADD COLUMN     "amount" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedById" INTEGER,
ADD COLUMN     "duration" INTEGER NOT NULL,
ADD COLUMN     "loanType" TEXT NOT NULL,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "purpose" TEXT NOT NULL,
ALTER COLUMN "creditRatingId" DROP NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE "Notification" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'UNREAD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "LoanApplication" ADD CONSTRAINT "LoanApplication_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoanApplication" ADD CONSTRAINT "LoanApplication_creditRatingId_fkey" FOREIGN KEY ("creditRatingId") REFERENCES "CreditRating"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
