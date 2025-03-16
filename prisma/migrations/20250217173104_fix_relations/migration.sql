/*
  Warnings:

  - The `status` column on the `CooperativeMember` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "CooperativeMember" ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'MEMBER',
DROP COLUMN "status",
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "cooperatives" ADD COLUMN     "allowNewMembers" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "loanInterestRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "maxMembers" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN     "minContribution" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "requireKYC" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "activities" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "cooperativeId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activities_pkey" PRIMARY KEY ("id")
);

-- RenameForeignKey
ALTER TABLE "CooperativeMember" RENAME CONSTRAINT "CooperativeMember_userId_fkey" TO "CooperativeMember_cooperativeUser_fkey";

-- AddForeignKey
ALTER TABLE "activities" ADD CONSTRAINT "activities_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activities" ADD CONSTRAINT "activities_cooperativeId_fkey" FOREIGN KEY ("cooperativeId") REFERENCES "cooperatives"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
