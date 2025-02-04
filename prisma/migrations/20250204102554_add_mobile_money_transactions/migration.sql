-- CreateTable
CREATE TABLE "MobileMoneyTransaction" (
    "id" SERIAL NOT NULL,
    "referenceNumber" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL,
    "rawResponse" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MobileMoneyTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MobileMoneyTransaction_referenceNumber_key" ON "MobileMoneyTransaction"("referenceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "MobileMoneyTransaction_transactionId_key" ON "MobileMoneyTransaction"("transactionId");
