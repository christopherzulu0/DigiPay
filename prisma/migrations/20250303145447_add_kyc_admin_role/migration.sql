-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'KYC_ADMIN';

-- AlterTable
ALTER TABLE "cooperatives" ALTER COLUMN "monthlyContribution" DROP DEFAULT;

-- CreateTable
CREATE TABLE "GlobalSetting" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "GlobalSetting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GlobalSetting_key_key" ON "GlobalSetting"("key");
