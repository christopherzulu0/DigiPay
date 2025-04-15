
-- Table structure for _prisma_migrations
DROP TABLE IF EXISTS "_prisma_migrations" CASCADE;
CREATE TABLE "_prisma_migrations" (
  "id" character varying(36) NOT NULL,
  "checksum" character varying(64) NOT NULL,
  "finished_at" timestamp with time zone,
  "migration_name" character varying(255) NOT NULL,
  "logs" text,
  "rolled_back_at" timestamp with time zone,
  "started_at" timestamp with time zone NOT NULL,
  "applied_steps_count" integer NOT NULL
);

-- Data for _prisma_migrations
INSERT INTO "_prisma_migrations" VALUES ('ca4fa66d-5431-43ff-8cd7-6b5ce029a61e', 'b2895353ced5354ca3f883ae5e1918841f24c4eb84c96a4dd0670bbb70266589', Sun Apr 13 2025 23:32:17 GMT+0200 (South Africa Standard Time), '20250413213216_production', NULL, NULL, Sun Apr 13 2025 23:32:16 GMT+0200 (South Africa Standard Time), 1);


-- Table structure for GlobalSetting
DROP TABLE IF EXISTS "GlobalSetting" CASCADE;
CREATE TABLE "GlobalSetting" (
  "id" integer NOT NULL,
  "key" text NOT NULL,
  "value" text NOT NULL
);


-- Table structure for VerificationToken
DROP TABLE IF EXISTS "VerificationToken" CASCADE;
CREATE TABLE "VerificationToken" (
  "identifier" text NOT NULL,
  "token" text NOT NULL,
  "expires" timestamp without time zone NOT NULL
);


-- Table structure for Transaction
DROP TABLE IF EXISTS "Transaction" CASCADE;
CREATE TABLE "Transaction" (
  "id" text NOT NULL,
  "referenceNumber" text NOT NULL,
  "phoneNumber" text,
  "amount" double precision NOT NULL,
  "status" text NOT NULL,
  "type" text NOT NULL,
  "rawResponse" text,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);

-- Data for Transaction
INSERT INTO "Transaction" VALUES ('TXN1744585212419IJM21', 'CONT-1744585210637-zksvp6n3m', '260971488377', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":283,"order_id":"CONT-1744585210637-zksvp6n3m","transaction_id":"282d7075-80d9-4c23-89d7-960752b82f6a","payer_number":"260971488377","status_code":200,"status_message":"Awaiting Payment Confirmation"}', Mon Apr 14 2025 01:00:13 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 01:04:27 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17445854960849EQ7I', 'CONT-1744585494621-q09zlv71j', '260962591106', 1, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":300,"order_id":"CONT-1744585494621-q09zlv71j","transaction_id":"95c5fc66-9268-4970-8a81-936bec1df873","payer_number":"260962591106","status_code":200,"status_message":"SUCCESSFUL"}', Mon Apr 14 2025 01:04:56 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 01:05:18 GMT+0200 (South Africa Standard Time));


-- Table structure for GatewayPartnerCommission
DROP TABLE IF EXISTS "GatewayPartnerCommission" CASCADE;
CREATE TABLE "GatewayPartnerCommission" (
  "id" integer NOT NULL,
  "partnerId" text NOT NULL,
  "partnerName" text NOT NULL,
  "startDate" timestamp without time zone NOT NULL,
  "endDate" timestamp without time zone NOT NULL,
  "transactionCount" integer NOT NULL,
  "transactionVolume" double precision NOT NULL,
  "calculatedCommission" double precision NOT NULL,
  "timePeriod" text NOT NULL,
  "calculatedAt" timestamp without time zone NOT NULL
);


-- Table structure for User
DROP TABLE IF EXISTS "User" CASCADE;
CREATE TABLE "User" (
  "id" integer NOT NULL,
  "memberId" text NOT NULL,
  "firstName" text NOT NULL,
  "lastName" text NOT NULL,
  "nrcPassportNumber" text NOT NULL,
  "nrcFrontImage" text,
  "nrcBackImage" text,
  "nrcPdfDocument" text,
  "residentialAddress" text NOT NULL,
  "gender" text NOT NULL,
  "dob" timestamp without time zone NOT NULL,
  "primaryContact" text NOT NULL,
  "email" text NOT NULL,
  "joinedDate" timestamp without time zone NOT NULL,
  "status" USER-DEFINED NOT NULL,
  "role" USER-DEFINED NOT NULL,
  "password" text NOT NULL,
  "clerkUserId" text,
  "twoFactorEnabled" boolean NOT NULL,
  "twoFactorSecret" text
);

-- Data for User
INSERT INTO "User" VALUES (1, 'MEM41824', 'Christopher', 'Zulu', '412787/53/1', NULL, NULL, 'https://utfs.io/f/NyYlP6LagevkwFQJFoKNuvVHzxgfA5PmdnjFRZ9KaGWMebS6', 'P. O box 580259', 'MALE', Tue Aug 26 1997 00:00:00 GMT+0200 (South Africa Standard Time), '0971488377', 'christopherzulu04@gmail.com', Mon Apr 14 2025 00:36:43 GMT+0200 (South Africa Standard Time), 'APPROVED', 'GROUP_MEMBER', '', 'user_2sCfYve7KA2VtTsY658Q78bQlCO', false, NULL);


-- Table structure for KYC
DROP TABLE IF EXISTS "KYC" CASCADE;
CREATE TABLE "KYC" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "status" text NOT NULL,
  "idType" text NOT NULL,
  "idNumber" text NOT NULL,
  "idImage" text NOT NULL,
  "employmentStatus" text NOT NULL,
  "employerName" text,
  "employmentDuration" text,
  "annualIncome" double precision NOT NULL,
  "payslips" ARRAY,
  "bankStatements" ARRAY,
  "additionalIncomeSources" jsonb,
  "verifiedDate" timestamp without time zone,
  "rejectedDate" timestamp without time zone,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);


-- Table structure for Dependent
DROP TABLE IF EXISTS "Dependent" CASCADE;
CREATE TABLE "Dependent" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "dependentMemberId" text NOT NULL,
  "firstName" text NOT NULL,
  "lastName" text NOT NULL,
  "nrcPassportBirthRecordNumber" text NOT NULL,
  "nrcPassportBirthRecordImage" text,
  "relationship" text NOT NULL,
  "residentialAddress" text NOT NULL,
  "gender" text NOT NULL,
  "dob" timestamp without time zone NOT NULL,
  "primaryContact" text,
  "email" text
);


-- Table structure for MobileMoneyAccount
DROP TABLE IF EXISTS "MobileMoneyAccount" CASCADE;
CREATE TABLE "MobileMoneyAccount" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "network" text NOT NULL,
  "accountNumber" text NOT NULL
);


-- Table structure for BankAccount
DROP TABLE IF EXISTS "BankAccount" CASCADE;
CREATE TABLE "BankAccount" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "accountName" text NOT NULL,
  "accountNumber" text NOT NULL,
  "bankId" integer NOT NULL
);


-- Table structure for Bank
DROP TABLE IF EXISTS "Bank" CASCADE;
CREATE TABLE "Bank" (
  "id" integer NOT NULL,
  "name" text NOT NULL,
  "sortCode" text NOT NULL,
  "isActive" boolean NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);


-- Table structure for LoanCategory
DROP TABLE IF EXISTS "LoanCategory" CASCADE;
CREATE TABLE "LoanCategory" (
  "id" integer NOT NULL,
  "name" text NOT NULL
);

-- Data for LoanCategory
INSERT INTO "LoanCategory" VALUES (1, 'Personal Loans');
INSERT INTO "LoanCategory" VALUES (2, 'Business Loans');


-- Table structure for Loan
DROP TABLE IF EXISTS "Loan" CASCADE;
CREATE TABLE "Loan" (
  "id" integer NOT NULL,
  "categoryId" integer NOT NULL,
  "name" text NOT NULL,
  "amount" double precision NOT NULL,
  "duration" integer NOT NULL,
  "percentage" double precision NOT NULL,
  "description" text
);

-- Data for Loan
INSERT INTO "Loan" VALUES (1, 1, 'Personal Loan ', 5000, 12, 5.5, 'Basic personal loan for small expenses');
INSERT INTO "Loan" VALUES (2, 1, 'Education Loan', 15000, 24, 6.5, 'Premium personal loan for larger expenses');
INSERT INTO "Loan" VALUES (3, 2, 'Business Loan', 25000, 36, 7.5, 'Loan for new business ventures');


-- Table structure for LoanApplication
DROP TABLE IF EXISTS "LoanApplication" CASCADE;
CREATE TABLE "LoanApplication" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "loanId" integer NOT NULL,
  "loanType" text NOT NULL,
  "amount" double precision NOT NULL,
  "duration" integer NOT NULL,
  "purpose" text NOT NULL,
  "status" text NOT NULL,
  "PaymentStatus" text NOT NULL,
  "applicationDate" timestamp without time zone NOT NULL,
  "approvedById" integer,
  "approvedAt" timestamp without time zone,
  "notes" text,
  "creditRatingId" integer,
  "amountPaid" double precision NOT NULL,
  "remainingBalance" double precision NOT NULL,
  "lastPaymentDate" timestamp without time zone,
  "cooperativeId" integer NOT NULL
);

-- Data for LoanApplication
INSERT INTO "LoanApplication" VALUES (1, 1, 2, 'Education Loan', 100, 30, 'home', 'PENDING', 'PENDING', Mon Apr 14 2025 01:07:31 GMT+0200 (South Africa Standard Time), NULL, NULL, 'Interest Rate: 3%', NULL, 0, 100.2465753424657, NULL, 1);


-- Table structure for CreditRating
DROP TABLE IF EXISTS "CreditRating" CASCADE;
CREATE TABLE "CreditRating" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "ratingLevel" text NOT NULL,
  "incomeProof" bytea,
  "salaryAmount" double precision,
  "salaryDeductions" jsonb,
  "rentalIncome" double precision,
  "rentalAgreement" bytea,
  "otherIncome" double precision,
  "otherIncomeProof" bytea,
  "ratingDate" timestamp without time zone NOT NULL,
  "lastUpdated" timestamp without time zone NOT NULL,
  "contributionScore" boolean NOT NULL,
  "score" integer NOT NULL
);

-- Data for CreditRating
INSERT INTO "CreditRating" VALUES (1, 1, 'No History', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Mon Apr 14 2025 00:57:51 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 01:04:40 GMT+0200 (South Africa Standard Time), true, 0);


-- Table structure for cooperatives
DROP TABLE IF EXISTS "cooperatives" CASCADE;
CREATE TABLE "cooperatives" (
  "id" integer NOT NULL,
  "name" text NOT NULL,
  "description" text NOT NULL,
  "groupRules" text NOT NULL,
  "monthlyContribution" double precision NOT NULL,
  "image" text,
  "createdById" integer NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL,
  "maxMembers" integer NOT NULL,
  "minContribution" double precision NOT NULL,
  "loanInterestRate" double precision NOT NULL,
  "allowNewMembers" boolean NOT NULL,
  "requireKYC" boolean NOT NULL
);

-- Data for cooperatives
INSERT INTO "cooperatives" VALUES (1, 'ZSIC', 'Created to save all kinds of people.', '<p>Respect everyone despite the age,race,nationality or religion.</p>', 20000, 'https://utfs.io/f/NyYlP6LagevkuZ9wdS5YXgn2fh8m3GaFeM6twBTc0SlJbOy4', 1, Mon Apr 14 2025 00:50:59 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:55:40 GMT+0200 (South Africa Standard Time), 100, 100, 3, true, false);


-- Table structure for LoanDisbursement
DROP TABLE IF EXISTS "LoanDisbursement" CASCADE;
CREATE TABLE "LoanDisbursement" (
  "id" integer NOT NULL,
  "loanApplicationId" integer NOT NULL,
  "amountDisbursed" double precision NOT NULL,
  "disbursementDate" timestamp without time zone NOT NULL,
  "approvedById" integer NOT NULL,
  "otpSent" text,
  "status" text NOT NULL
);


-- Table structure for AccountTransaction
DROP TABLE IF EXISTS "AccountTransaction" CASCADE;
CREATE TABLE "AccountTransaction" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "transactionTypeId" integer NOT NULL,
  "amount" double precision NOT NULL,
  "transactionDate" timestamp without time zone NOT NULL,
  "referenceNumber" text NOT NULL,
  "loanApplicationId" integer
);

-- Data for AccountTransaction
INSERT INTO "AccountTransaction" VALUES (1, 1, 1, 1, Mon Apr 14 2025 01:00:10 GMT+0200 (South Africa Standard Time), 'CONT-1744585210637-zksvp6n3m', NULL);
INSERT INTO "AccountTransaction" VALUES (2, 1, 1, 1, Mon Apr 14 2025 01:04:54 GMT+0200 (South Africa Standard Time), 'CONT-1744585494621-q09zlv71j', NULL);


-- Table structure for TransactionType
DROP TABLE IF EXISTS "TransactionType" CASCADE;
CREATE TABLE "TransactionType" (
  "id" integer NOT NULL,
  "name" text NOT NULL
);

-- Data for TransactionType
INSERT INTO "TransactionType" VALUES (1, 'CONTRIBUTION');
INSERT INTO "TransactionType" VALUES (2, 'LOAN_PAYMENT');


-- Table structure for CreditScoreHistory
DROP TABLE IF EXISTS "CreditScoreHistory" CASCADE;
CREATE TABLE "CreditScoreHistory" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "score" integer NOT NULL,
  "status" text NOT NULL,
  "details" jsonb,
  "createdAt" timestamp without time zone NOT NULL
);


-- Table structure for LoanManagement
DROP TABLE IF EXISTS "LoanManagement" CASCADE;
CREATE TABLE "LoanManagement" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "amountApproved" double precision NOT NULL,
  "interestRate" double precision NOT NULL,
  "tenure" integer NOT NULL,
  "status" text NOT NULL,
  "approvedById" integer NOT NULL,
  "approvedAt" timestamp without time zone NOT NULL,
  "disbursedAt" timestamp without time zone,
  "otpSent" text,
  "otpVerified" boolean NOT NULL
);


-- Table structure for Issue
DROP TABLE IF EXISTS "Issue" CASCADE;
CREATE TABLE "Issue" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "issueType" text NOT NULL,
  "description" text NOT NULL,
  "issueDate" timestamp without time zone NOT NULL
);


-- Table structure for Contribution
DROP TABLE IF EXISTS "Contribution" CASCADE;
CREATE TABLE "Contribution" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "amount" double precision NOT NULL,
  "contributionDate" timestamp without time zone NOT NULL,
  "paymentMethod" text NOT NULL,
  "category" text,
  "status" text NOT NULL,
  "approvedById" integer,
  "approvedAt" timestamp without time zone,
  "notes" text,
  "transactionId" integer NOT NULL,
  "goalId" integer,
  "remainingAmount" double precision,
  "nextPaymentAmount" double precision,
  "nextPaymentDate" timestamp without time zone,
  "cooperativeId" integer NOT NULL
);

-- Data for Contribution
INSERT INTO "Contribution" VALUES (1, 1, 1, Mon Apr 14 2025 01:00:10 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'monthlyDues', 'PENDING', NULL, NULL, NULL, 1, NULL, NULL, NULL, NULL, 1);
INSERT INTO "Contribution" VALUES (2, 1, 3000, Mon Apr 14 2025 01:04:54 GMT+0200 (South Africa Standard Time), 'MTN ZM', 'monthlyDues', 'Approved', 1, Mon Apr 14 2025 01:07:09 GMT+0200 (South Africa Standard Time), NULL, 2, NULL, NULL, NULL, NULL, 1);


-- Table structure for ContributionGoal
DROP TABLE IF EXISTS "ContributionGoal" CASCADE;
CREATE TABLE "ContributionGoal" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "targetAmount" double precision NOT NULL,
  "startDate" timestamp without time zone NOT NULL,
  "endDate" timestamp without time zone NOT NULL,
  "category" text,
  "description" text,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);


-- Table structure for PasswordReset
DROP TABLE IF EXISTS "PasswordReset" CASCADE;
CREATE TABLE "PasswordReset" (
  "id" integer NOT NULL,
  "token" text NOT NULL,
  "userId" integer NOT NULL,
  "expiresAt" timestamp without time zone NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "used" boolean NOT NULL
);


-- Table structure for Notification
DROP TABLE IF EXISTS "Notification" CASCADE;
CREATE TABLE "Notification" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "type" text NOT NULL,
  "message" text NOT NULL,
  "status" text NOT NULL,
  "createdAt" timestamp without time zone NOT NULL
);


-- Table structure for ContributionAllocation
DROP TABLE IF EXISTS "ContributionAllocation" CASCADE;
CREATE TABLE "ContributionAllocation" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "contributionId" integer NOT NULL,
  "month" timestamp without time zone NOT NULL,
  "amount" double precision NOT NULL
);


-- Table structure for Account
DROP TABLE IF EXISTS "Account" CASCADE;
CREATE TABLE "Account" (
  "id" text NOT NULL,
  "userId" integer NOT NULL,
  "type" text NOT NULL,
  "provider" text NOT NULL,
  "providerAccountId" text NOT NULL,
  "refresh_token" text,
  "access_token" text,
  "expires_at" integer,
  "token_type" text,
  "scope" text,
  "id_token" text,
  "session_state" text
);


-- Table structure for Session
DROP TABLE IF EXISTS "Session" CASCADE;
CREATE TABLE "Session" (
  "id" text NOT NULL,
  "sessionToken" text NOT NULL,
  "userId" integer NOT NULL,
  "expires" timestamp without time zone NOT NULL
);


-- Table structure for CooperativeMember
DROP TABLE IF EXISTS "CooperativeMember" CASCADE;
CREATE TABLE "CooperativeMember" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "cooperativeId" integer NOT NULL,
  "role" text NOT NULL,
  "status" text NOT NULL,
  "joinedDate" timestamp without time zone NOT NULL,
  "isBanned" boolean NOT NULL,
  "bannedAt" timestamp without time zone,
  "bannedBy" integer
);

-- Data for CooperativeMember
INSERT INTO "CooperativeMember" VALUES (1, 1, 1, 'MEMBER', 'APPROVED', Mon Apr 14 2025 00:50:59 GMT+0200 (South Africa Standard Time), false, NULL, NULL);


-- Table structure for GroupInvite
DROP TABLE IF EXISTS "GroupInvite" CASCADE;
CREATE TABLE "GroupInvite" (
  "id" integer NOT NULL,
  "cooperativeId" integer NOT NULL,
  "email" text NOT NULL,
  "status" USER-DEFINED NOT NULL,
  "expiresAt" timestamp without time zone NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "createdBy" integer NOT NULL
);


-- Table structure for Announcement
DROP TABLE IF EXISTS "Announcement" CASCADE;
CREATE TABLE "Announcement" (
  "id" integer NOT NULL,
  "cooperativeId" integer NOT NULL,
  "title" text NOT NULL,
  "content" text NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "createdBy" integer NOT NULL
);


-- Table structure for Report
DROP TABLE IF EXISTS "Report" CASCADE;
CREATE TABLE "Report" (
  "id" integer NOT NULL,
  "cooperativeId" integer NOT NULL,
  "type" USER-DEFINED NOT NULL,
  "startDate" timestamp without time zone NOT NULL,
  "endDate" timestamp without time zone NOT NULL,
  "data" jsonb NOT NULL,
  "createdAt" timestamp without time zone NOT NULL
);


-- Table structure for activities
DROP TABLE IF EXISTS "activities" CASCADE;
CREATE TABLE "activities" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "cooperativeId" integer NOT NULL,
  "type" text NOT NULL,
  "action" text NOT NULL,
  "details" text NOT NULL,
  "createdAt" timestamp without time zone NOT NULL
);


-- Table structure for Invite
DROP TABLE IF EXISTS "Invite" CASCADE;
CREATE TABLE "Invite" (
  "id" text NOT NULL,
  "email" text NOT NULL,
  "role" text NOT NULL,
  "status" text NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "cooperativeId" integer NOT NULL,
  "invitedById" integer NOT NULL
);


-- Table structure for CooperativeMembership
DROP TABLE IF EXISTS "CooperativeMembership" CASCADE;
CREATE TABLE "CooperativeMembership" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "cooperativeId" integer NOT NULL,
  "role" text NOT NULL,
  "joinedAt" timestamp without time zone NOT NULL
);


-- Table structure for AuditLog
DROP TABLE IF EXISTS "AuditLog" CASCADE;
CREATE TABLE "AuditLog" (
  "id" text NOT NULL,
  "timestamp" timestamp without time zone NOT NULL,
  "userId" integer NOT NULL,
  "action" text NOT NULL,
  "resource" text NOT NULL,
  "details" text,
  "status" text NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);


-- Table structure for gateway_partners
DROP TABLE IF EXISTS "gateway_partners" CASCADE;
CREATE TABLE "gateway_partners" (
  "id" text NOT NULL,
  "name" text NOT NULL,
  "agreementType" text NOT NULL,
  "rate" text NOT NULL,
  "transactionVolume" double precision NOT NULL,
  "calculatedCommission" double precision NOT NULL,
  "status" text NOT NULL,
  "description" text,
  "contactEmail" text,
  "contactPhone" text,
  "website" text,
  "apiKey" text,
  "secretKey" text,
  "createdBy" text NOT NULL,
  "updatedBy" text NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);


-- Table structure for CommissionAgreement
DROP TABLE IF EXISTS "CommissionAgreement" CASCADE;
CREATE TABLE "CommissionAgreement" (
  "id" integer NOT NULL,
  "name" text NOT NULL,
  "type" text NOT NULL,
  "rate" text NOT NULL,
  "partnerId" text NOT NULL,
  "startDate" timestamp without time zone NOT NULL,
  "endDate" timestamp without time zone NOT NULL,
  "status" text NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);


-- Table structure for Role
DROP TABLE IF EXISTS "Role" CASCADE;
CREATE TABLE "Role" (
  "id" integer NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "isSystem" boolean NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL,
  "timeRestrictions" text
);


-- Table structure for _UserRoles
DROP TABLE IF EXISTS "_UserRoles" CASCADE;
CREATE TABLE "_UserRoles" (
  "A" integer NOT NULL,
  "B" integer NOT NULL
);


-- Table structure for Permission
DROP TABLE IF EXISTS "Permission" CASCADE;
CREATE TABLE "Permission" (
  "id" integer NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);

-- Data for Permission
INSERT INTO "Permission" VALUES (1, 'dashboard.view', 'View Dashboard', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (2, 'invoices.delete', 'Delete Invoices', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (3, 'invoices.approve', 'Approve Invoices', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (4, 'transactions.view', 'View Transactions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (5, 'transactions.create', 'Create Transactions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (6, 'transactions.edit', 'Edit Transactions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (7, 'transactions.delete', 'Delete Transactions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (8, 'transactions.export', 'Export Transactions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (9, 'members.view', 'View Members', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (10, 'members.create', 'Create Members', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (11, 'members.edit', 'Edit Members', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (12, 'members.delete', 'Delete Members', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (13, 'members.import', 'Import Members', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (14, 'members.export', 'Export Members', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (15, 'payments.view', 'View Payments', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (16, 'payments.process', 'Process Payments', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (17, 'payments.refund', 'Refund Payments', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (18, 'payments.settings', 'Manage Payment Settings', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (19, 'reports.view', 'View Reports', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (20, 'reports.create', 'Create Reports', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (21, 'reports.export', 'Export Reports', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (22, 'reports.schedule', 'Schedule Reports', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (23, 'settings.view', 'View Settings', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (24, 'settings.edit', 'Edit Settings', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (25, 'settings.users', 'Manage Users', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (26, 'settings.roles', 'Manage Roles', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (27, 'settings.integrations', 'Manage Integrations', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (28, 'cooperatives.view', 'View Cooperatives', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (29, 'cooperatives.create', 'Create Cooperatives', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (30, 'cooperatives.edit', 'Edit Cooperatives', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (31, 'cooperatives.delete', 'Delete Cooperatives', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (32, 'cooperatives.manage_members', 'Manage Cooperative Members', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (33, 'cooperatives.view_reports', 'View Cooperative Reports', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (34, 'loans.view', 'View Loans', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (35, 'loans.create', 'Create Loans', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (36, 'loans.edit', 'Edit Loans', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (37, 'loans.delete', 'Delete Loans', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (38, 'loans.approve', 'Approve Loans', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (39, 'loans.disburse', 'Disburse Loans', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (40, 'loans.manage_payments', 'Manage Loan Payments', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (41, 'contributions.view', 'View Contributions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (42, 'contributions.create', 'Create Contributions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (43, 'contributions.edit', 'Edit Contributions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (44, 'contributions.approve', 'Approve Contributions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (45, 'contributions.history', ' Contributions History', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (46, 'announcements.view', 'View Announcements', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (47, 'announcements.create', 'Create Announcements', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (48, 'announcements.edit', 'Edit Announcements', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (49, 'announcements.delete', 'Delete Announcements', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (50, 'activities.view', 'View Activities', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (51, 'activities.create', 'Create Activities', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (52, 'kyc.view', 'View KYC Information', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (53, 'kyc.submission', 'KYC Submission', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (54, 'kyc.rejected', 'KYC Rejected', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (55, 'kyc.verify', 'Verify KYC Information', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (56, 'kyc.reject', 'Reject KYC Information', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (57, 'commissions.view', 'View Commissions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (58, 'commissions.manage', 'Manage Commissions', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (59, 'commissions.reports', 'View Commission Reports', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (60, 'invoices.view', 'View Invoices', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (61, 'invoices.create', 'Create Invoices', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (62, 'invoices.edit', 'Edit Invoices', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Permission" VALUES (63, 'dashboard.customize', 'Customize Dashboard', Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time), Mon Apr 14 2025 00:27:12 GMT+0200 (South Africa Standard Time));


-- Table structure for _PermissionToRole
DROP TABLE IF EXISTS "_PermissionToRole" CASCADE;
CREATE TABLE "_PermissionToRole" (
  "A" integer NOT NULL,
  "B" integer NOT NULL
);

