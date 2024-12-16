/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `TransactionType` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "TransactionType_name_key" ON "TransactionType"("name");
