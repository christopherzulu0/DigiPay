-- AlterEnum
ALTER TYPE "MemberStatus" ADD VALUE 'BANNED';

-- AlterTable
ALTER TABLE "CooperativeMember" ALTER COLUMN "status" DROP DEFAULT;
