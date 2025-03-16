/*
  Warnings:

  - The values [MEMBER,KYC_APPROVER,LOAN_APPROVER,CONTRIBUTION_APPROVER] on the enum `UserRole` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `role` on the `CooperativeMember` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "UserRole_new" AS ENUM ('ADMIN', 'GROUP_ADMIN', 'CONTRIBUTION_ADMIN', 'LOAN_ADMIN', 'GROUP_MEMBER', 'GUEST');
ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "UserRole_new" USING ("role"::text::"UserRole_new");
ALTER TYPE "UserRole" RENAME TO "UserRole_old";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";
DROP TYPE "UserRole_old";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'GUEST';
COMMIT;

-- AlterTable
ALTER TABLE "CooperativeMember" DROP COLUMN "role";

-- DropEnum
DROP TYPE "GroupRole";
