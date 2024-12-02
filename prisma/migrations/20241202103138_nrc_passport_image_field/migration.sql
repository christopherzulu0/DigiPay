/*
  Warnings:

  - A unique constraint covering the columns `[nrcPassportBirthRecordImage]` on the table `Dependent` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Dependent" ADD COLUMN     "nrcPassportBirthRecordImage" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Dependent_nrcPassportBirthRecordImage_key" ON "Dependent"("nrcPassportBirthRecordImage");
