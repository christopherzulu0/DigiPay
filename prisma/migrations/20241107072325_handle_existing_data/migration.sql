/*
  Warnings:

  - You are about to drop the column `creditRating` on the `LoanApplication` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[referenceNumber]` on the table `AccountTransaction` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[dependentMemberId]` on the table `Dependent` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nrcPassportBirthRecordNumber]` on the table `Dependent` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `Dependent` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[memberId]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Made the column `amount` on table `AccountTransaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `transactionDate` on table `AccountTransaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `referenceNumber` on table `AccountTransaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `accountName` on table `BankAccount` required. This step will fail if there are existing NULL values in that column.
  - Made the column `accountNumber` on table `BankAccount` required. This step will fail if there are existing NULL values in that column.
  - Made the column `bankName` on table `BankAccount` required. This step will fail if there are existing NULL values in that column.
  - Made the column `sortCode` on table `BankAccount` required. This step will fail if there are existing NULL values in that column.
  - Made the column `ratingLevel` on table `CreditRating` required. This step will fail if there are existing NULL values in that column.
  - Made the column `ratingDate` on table `CreditRating` required. This step will fail if there are existing NULL values in that column.
  - Made the column `lastUpdated` on table `CreditRating` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `dependentMemberId` to the `Dependent` table without a default value. This is not possible if the table is not empty.
  - Made the column `firstName` on table `Dependent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `lastName` on table `Dependent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `relationship` on table `Dependent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `nrcPassportBirthRecordNumber` on table `Dependent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `nrcPassportBirthRecordImage` on table `Dependent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `residentialAddress` on table `Dependent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `gender` on table `Dependent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `dob` on table `Dependent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `issueType` on table `Issue` required. This step will fail if there are existing NULL values in that column.
  - Made the column `description` on table `Issue` required. This step will fail if there are existing NULL values in that column.
  - Made the column `issueDate` on table `Issue` required. This step will fail if there are existing NULL values in that column.
  - Made the column `status` on table `KYC` required. This step will fail if there are existing NULL values in that column.
  - Made the column `name` on table `Loan` required. This step will fail if there are existing NULL values in that column.
  - Made the column `amount` on table `Loan` required. This step will fail if there are existing NULL values in that column.
  - Made the column `duration` on table `Loan` required. This step will fail if there are existing NULL values in that column.
  - Made the column `percentage` on table `Loan` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `creditRatingId` to the `LoanApplication` table without a default value. This is not possible if the table is not empty.
  - Made the column `amountRequested` on table `LoanApplication` required. This step will fail if there are existing NULL values in that column.
  - Made the column `repaymentPeriod` on table `LoanApplication` required. This step will fail if there are existing NULL values in that column.
  - Made the column `status` on table `LoanApplication` required. This step will fail if there are existing NULL values in that column.
  - Made the column `applicationDate` on table `LoanApplication` required. This step will fail if there are existing NULL values in that column.
  - Made the column `name` on table `LoanCategory` required. This step will fail if there are existing NULL values in that column.
  - Made the column `amountDisbursed` on table `LoanDisbursement` required. This step will fail if there are existing NULL values in that column.
  - Made the column `disbursementDate` on table `LoanDisbursement` required. This step will fail if there are existing NULL values in that column.
  - Made the column `status` on table `LoanDisbursement` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `approvedById` to the `LoanManagement` table without a default value. This is not possible if the table is not empty.
  - Made the column `amountApproved` on table `LoanManagement` required. This step will fail if there are existing NULL values in that column.
  - Made the column `interestRate` on table `LoanManagement` required. This step will fail if there are existing NULL values in that column.
  - Made the column `tenure` on table `LoanManagement` required. This step will fail if there are existing NULL values in that column.
  - Made the column `status` on table `LoanManagement` required. This step will fail if there are existing NULL values in that column.
  - Made the column `network` on table `MobileMoneyAccount` required. This step will fail if there are existing NULL values in that column.
  - Made the column `accountNumber` on table `MobileMoneyAccount` required. This step will fail if there are existing NULL values in that column.
  - Made the column `name` on table `TransactionType` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `memberId` to the `User` table without a default value. This is not possible if the table is not empty.
  - Made the column `firstName` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `lastName` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `nrcPassportNumber` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `nrcPassportImage` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `residentialAddress` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `gender` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `dob` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `primaryContact` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `email` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `joinedDate` on table `User` required. This step will fail if there are existing NULL values in that column.
  - Made the column `status` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "AccountTransaction" ADD COLUMN     "loanApplicationId" INTEGER,
ALTER COLUMN "amount" SET NOT NULL,
ALTER COLUMN "transactionDate" SET NOT NULL,
ALTER COLUMN "transactionDate" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "referenceNumber" SET NOT NULL;

-- AlterTable
ALTER TABLE "BankAccount" ALTER COLUMN "accountName" SET NOT NULL,
ALTER COLUMN "accountNumber" SET NOT NULL,
ALTER COLUMN "bankName" SET NOT NULL,
ALTER COLUMN "sortCode" SET NOT NULL;

-- AlterTable
ALTER TABLE "CreditRating" ADD COLUMN     "otherIncome" DOUBLE PRECISION,
ADD COLUMN     "otherIncomeProof" BYTEA,
ADD COLUMN     "rentalAgreement" BYTEA,
ADD COLUMN     "salaryAmount" DOUBLE PRECISION,
ADD COLUMN     "salaryDeductions" JSONB,
ALTER COLUMN "ratingLevel" SET NOT NULL,
ALTER COLUMN "ratingDate" SET NOT NULL,
ALTER COLUMN "ratingDate" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "lastUpdated" SET NOT NULL;

-- AlterTable
ALTER TABLE "Dependent" ADD COLUMN     "dependentMemberId" TEXT NOT NULL,
ALTER COLUMN "firstName" SET NOT NULL,
ALTER COLUMN "lastName" SET NOT NULL,
ALTER COLUMN "relationship" SET NOT NULL,
ALTER COLUMN "nrcPassportBirthRecordNumber" SET NOT NULL,
ALTER COLUMN "nrcPassportBirthRecordImage" SET NOT NULL,
ALTER COLUMN "residentialAddress" SET NOT NULL,
ALTER COLUMN "gender" SET NOT NULL,
ALTER COLUMN "dob" SET NOT NULL;

-- AlterTable
ALTER TABLE "Issue" ALTER COLUMN "issueType" SET NOT NULL,
ALTER COLUMN "description" SET NOT NULL,
ALTER COLUMN "issueDate" SET NOT NULL,
ALTER COLUMN "issueDate" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "KYC" ALTER COLUMN "status" SET NOT NULL;

-- AlterTable
ALTER TABLE "Loan" ALTER COLUMN "name" SET NOT NULL,
ALTER COLUMN "amount" SET NOT NULL,
ALTER COLUMN "duration" SET NOT NULL,
ALTER COLUMN "percentage" SET NOT NULL;

-- AlterTable
ALTER TABLE "LoanApplication" DROP COLUMN "creditRating",
ADD COLUMN     "creditRatingId" INTEGER NOT NULL,
ALTER COLUMN "amountRequested" SET NOT NULL,
ALTER COLUMN "repaymentPeriod" SET NOT NULL,
ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "applicationDate" SET NOT NULL,
ALTER COLUMN "applicationDate" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "LoanCategory" ALTER COLUMN "name" SET NOT NULL;

-- AlterTable
ALTER TABLE "LoanDisbursement" ALTER COLUMN "amountDisbursed" SET NOT NULL,
ALTER COLUMN "disbursementDate" SET NOT NULL,
ALTER COLUMN "disbursementDate" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "status" SET NOT NULL;

-- AlterTable
ALTER TABLE "LoanManagement" ADD COLUMN     "approvedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "approvedById" INTEGER NOT NULL,
ADD COLUMN     "disbursedAt" TIMESTAMP(3),
ADD COLUMN     "otpSent" TEXT,
ADD COLUMN     "otpVerified" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "amountApproved" SET NOT NULL,
ALTER COLUMN "interestRate" SET NOT NULL,
ALTER COLUMN "tenure" SET NOT NULL,
ALTER COLUMN "status" SET NOT NULL;

-- AlterTable
ALTER TABLE "MobileMoneyAccount" ALTER COLUMN "network" SET NOT NULL,
ALTER COLUMN "accountNumber" SET NOT NULL;

-- AlterTable
ALTER TABLE "TransactionType" ALTER COLUMN "name" SET NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "memberId" TEXT NOT NULL,
ALTER COLUMN "firstName" SET NOT NULL,
ALTER COLUMN "lastName" SET NOT NULL,
ALTER COLUMN "nrcPassportNumber" SET NOT NULL,
ALTER COLUMN "nrcPassportImage" SET NOT NULL,
ALTER COLUMN "residentialAddress" SET NOT NULL,
ALTER COLUMN "gender" SET NOT NULL,
ALTER COLUMN "dob" SET NOT NULL,
ALTER COLUMN "primaryContact" SET NOT NULL,
ALTER COLUMN "email" SET NOT NULL,
ALTER COLUMN "joinedDate" SET NOT NULL,
ALTER COLUMN "joinedDate" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "status" SET NOT NULL;

-- CreateTable
CREATE TABLE "Contribution" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "contributionDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paymentMethod" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "approvedById" INTEGER,
    "approvedAt" TIMESTAMP(3),
    "notes" TEXT,
    "transactionId" INTEGER NOT NULL,

    CONSTRAINT "Contribution_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Contribution_transactionId_key" ON "Contribution"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "AccountTransaction_referenceNumber_key" ON "AccountTransaction"("referenceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Dependent_dependentMemberId_key" ON "Dependent"("dependentMemberId");

-- CreateIndex
CREATE UNIQUE INDEX "Dependent_nrcPassportBirthRecordNumber_key" ON "Dependent"("nrcPassportBirthRecordNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Dependent_email_key" ON "Dependent"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_memberId_key" ON "User"("memberId");

-- AddForeignKey
ALTER TABLE "LoanApplication" ADD CONSTRAINT "LoanApplication_creditRatingId_fkey" FOREIGN KEY ("creditRatingId") REFERENCES "CreditRating"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccountTransaction" ADD CONSTRAINT "AccountTransaction_loanApplicationId_fkey" FOREIGN KEY ("loanApplicationId") REFERENCES "LoanApplication"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoanManagement" ADD CONSTRAINT "LoanManagement_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contribution" ADD CONSTRAINT "Contribution_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contribution" ADD CONSTRAINT "Contribution_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contribution" ADD CONSTRAINT "Contribution_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "AccountTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
