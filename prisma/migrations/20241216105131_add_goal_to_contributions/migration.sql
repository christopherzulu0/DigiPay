-- AlterTable
ALTER TABLE "Contribution" ADD COLUMN     "goalId" INTEGER;

-- AddForeignKey
ALTER TABLE "Contribution" ADD CONSTRAINT "Contribution_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "ContributionGoal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
