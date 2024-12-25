/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `CreditRating` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "CreditRating_userId_key" ON "CreditRating"("userId");
