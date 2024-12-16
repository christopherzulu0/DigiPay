-- CreateTable
CREATE TABLE "ContributionGoal" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "targetAmount" DOUBLE PRECISION NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" TIMESTAMP(3) NOT NULL,
    "category" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContributionGoal_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ContributionGoal" ADD CONSTRAINT "ContributionGoal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
