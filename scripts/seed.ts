import { PrismaClient, UserRole, UserStatus } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// Map string values to enum values
function mapUserRole(role: string): UserRole {
  switch (role) {
    case 'ADMIN':
      return UserRole.ADMIN;
    case 'KYC_ADMIN':
      return UserRole.KYC_ADMIN;
    case 'GROUP_ADMIN':
      return UserRole.GROUP_ADMIN;
    case 'CONTRIBUTION_ADMIN':
      return UserRole.CONTRIBUTION_ADMIN;
    case 'LOAN_ADMIN':
      return UserRole.LOAN_ADMIN;
    case 'GROUP_MEMBER':
      return UserRole.GROUP_MEMBER;
    case 'GUEST':
      return UserRole.GUEST;
    case 'MEMBER':
      return UserRole.GROUP_MEMBER;
    case 'KYC_APPROVER':
      return UserRole.KYC_ADMIN;
    case 'LOAN_APPROVER':
      return UserRole.LOAN_ADMIN;
    default:
      return UserRole.GUEST;
  }
}

function mapUserStatus(status: string): UserStatus {
  switch (status) {
    case 'APPROVED':
      return UserStatus.APPROVED;
    case 'REJECTED':
      return UserStatus.REJECTED;
    case 'PENDING':
      return UserStatus.PENDING;
    case 'BANNED':
      return UserStatus.BANNED;
    default:
      return UserStatus.PENDING;
  }
}

async function seedBaseData() {
  try {
    console.log('Starting base data seeding...');
    
    // Delete existing data in correct order (respecting foreign key constraints)
    await prisma.contributionAllocation.deleteMany();
    await prisma.contribution.deleteMany();
    await prisma.accountTransaction.deleteMany();
    await prisma.loanDisbursement.deleteMany();
    await prisma.loanApplication.deleteMany();
    await prisma.loan.deleteMany();
    await prisma.loanCategory.deleteMany();
    await prisma.transactionType.deleteMany();
    await prisma.permission.deleteMany();

    console.log('Existing data cleared');

    // Create default transaction types
    await prisma.transactionType.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        name: 'CONTRIBUTION'
      }
    });

    await prisma.transactionType.upsert({
      where: { id: 2 },
      update: {},
      create: {
        id: 2,
        name: 'LOAN_PAYMENT'
      }
    });

    console.log('Transaction types created');

    // Create loan categories
    const personalCategory = await prisma.loanCategory.create({
      data: {
        name: 'Personal Loans'
      }
    });

    const businessCategory = await prisma.loanCategory.create({
      data: {
        name: 'Business Loans'
      }
    });

    console.log('Created loan categories:', { personalCategory, businessCategory });

    // Create loan types
    const loans = await prisma.loan.createMany({
      data: [
        {
          categoryId: personalCategory.id,
          name: 'Personal Loan',
          amount: 5000,
          duration: 12,
          percentage: 5.5,
          description: 'Basic personal loan for small expenses'
        },
        {
          categoryId: personalCategory.id,
          name: 'Education Loan',
          amount: 15000,
          duration: 24,
          percentage: 6.5,
          description: 'Premium personal loan for larger expenses'
        },
        {
          categoryId: businessCategory.id,
          name: 'Business Loan',
          amount: 25000,
          duration: 36,
          percentage: 7.5,
          description: 'Loan for new business ventures'
        }
      ]
    });

    console.log('Created loans:', loans);

    // Create permissions
    const permissions = await Promise.all([
      // Dashboard permissions
      prisma.permission.create({
        data: { name: "dashboard.view", description: "View Dashboard" },
      }),
      prisma.permission.create({
        data: { name: "dashboard.customize", description: "Customize Dashboard" },
      }),

      // Invoice permissions
      prisma.permission.create({
        data: { name: "invoices.view", description: "View Invoices" },
      }),
      prisma.permission.create({
        data: { name: "invoices.create", description: "Create Invoices" },
      }),
      prisma.permission.create({
        data: { name: "invoices.edit", description: "Edit Invoices" },
      }),
      prisma.permission.create({
        data: { name: "invoices.delete", description: "Delete Invoices" },
      }),
      prisma.permission.create({
        data: { name: "invoices.approve", description: "Approve Invoices" },
      }),

      // Transaction permissions
      prisma.permission.create({
        data: { name: "transactions.view", description: "View Transactions" },
      }),
      prisma.permission.create({
        data: { name: "transactions.create", description: "Create Transactions" },
      }),
      prisma.permission.create({
        data: { name: "transactions.edit", description: "Edit Transactions" },
      }),
      prisma.permission.create({
        data: { name: "transactions.delete", description: "Delete Transactions" },
      }),
      prisma.permission.create({
        data: { name: "transactions.export", description: "Export Transactions" },
      }),

      // Member permissions
      prisma.permission.create({
        data: { name: "members.view", description: "View Members" },
      }),
      prisma.permission.create({
        data: { name: "members.create", description: "Create Members" },
      }),
      prisma.permission.create({
        data: { name: "members.edit", description: "Edit Members" },
      }),
      prisma.permission.create({
        data: { name: "members.delete", description: "Delete Members" },
      }),
      prisma.permission.create({
        data: { name: "members.import", description: "Import Members" },
      }),
      prisma.permission.create({
        data: { name: "members.export", description: "Export Members" },
      }),

      // Payment permissions
      prisma.permission.create({
        data: { name: "payments.view", description: "View Payments" },
      }),
      prisma.permission.create({
        data: { name: "payments.process", description: "Process Payments" },
      }),
      prisma.permission.create({
        data: { name: "payments.refund", description: "Refund Payments" },
      }),
      prisma.permission.create({
        data: { name: "payments.settings", description: "Manage Payment Settings" },
      }),

      // Report permissions
      prisma.permission.create({
        data: { name: "reports.view", description: "View Reports" },
      }),
      prisma.permission.create({
        data: { name: "reports.create", description: "Create Reports" },
      }),
      prisma.permission.create({
        data: { name: "reports.export", description: "Export Reports" },
      }),
      prisma.permission.create({
        data: { name: "reports.schedule", description: "Schedule Reports" },
      }),

      // Settings permissions
      prisma.permission.create({
        data: { name: "settings.view", description: "View Settings" },
      }),
      prisma.permission.create({
        data: { name: "settings.edit", description: "Edit Settings" },
      }),
      prisma.permission.create({
        data: { name: "settings.users", description: "Manage Users" },
      }),
      prisma.permission.create({
        data: { name: "settings.roles", description: "Manage Roles" },
      }),
      prisma.permission.create({
        data: { name: "settings.integrations", description: "Manage Integrations" },
      }),
      
      // Cooperative permissions
      prisma.permission.create({
        data: { name: "cooperatives.view", description: "View Cooperatives" },
      }),
      prisma.permission.create({
        data: { name: "cooperatives.create", description: "Create Cooperatives" },
      }),
      prisma.permission.create({
        data: { name: "cooperatives.edit", description: "Edit Cooperatives" },
      }),
      prisma.permission.create({
        data: { name: "cooperatives.delete", description: "Delete Cooperatives" },
      }),
      prisma.permission.create({
        data: { name: "cooperatives.manage_members", description: "Manage Cooperative Members" },
      }),
      prisma.permission.create({
        data: { name: "cooperatives.view_reports", description: "View Cooperative Reports" },
      }),
      
      // Loan permissions
      prisma.permission.create({
        data: { name: "loans.view", description: "View Loans" },
      }),
      prisma.permission.create({
        data: { name: "loans.create", description: "Create Loans" },
      }),
      prisma.permission.create({
        data: { name: "loans.edit", description: "Edit Loans" },
      }),
      prisma.permission.create({
        data: { name: "loans.delete", description: "Delete Loans" },
      }),
      prisma.permission.create({
        data: { name: "loans.approve", description: "Approve Loans" },
      }),
      prisma.permission.create({
        data: { name: "loans.disburse", description: "Disburse Loans" },
      }),
      prisma.permission.create({
        data: { name: "loans.manage_payments", description: "Manage Loan Payments" },
      }),
      
      // Contribution permissions
      prisma.permission.create({
        data: { name: "contributions.view", description: "View Contributions" },
      }),
      prisma.permission.create({
        data: { name: "contributions.create", description: "Create Contributions" },
      }),
      prisma.permission.create({
        data: { name: "contributions.edit", description: "Edit Contributions" },
      }),
      prisma.permission.create({
        data: { name: "contributions.approve", description: "Approve Contributions" },
      }),
      prisma.permission.create({
        data: { name: "contributions.history", description: " Contributions History" },
      }),
      
      // Announcement permissions
      prisma.permission.create({
        data: { name: "announcements.view", description: "View Announcements" },
      }),
      prisma.permission.create({
        data: { name: "announcements.create", description: "Create Announcements" },
      }),
      prisma.permission.create({
        data: { name: "announcements.edit", description: "Edit Announcements" },
      }),
      prisma.permission.create({
        data: { name: "announcements.delete", description: "Delete Announcements" },
      }),
      
      // Activity permissions
      prisma.permission.create({
        data: { name: "activities.view", description: "View Activities" },
      }),
      prisma.permission.create({
        data: { name: "activities.create", description: "Create Activities" },
      }),
      
      // KYC permissions
      prisma.permission.create({
        data: { name: "kyc.view", description: "View KYC Information" },
      }),
      prisma.permission.create({
        data: { name: "kyc.submission", description: "KYC Submission" },
      }),
      prisma.permission.create({
        data: { name: "kyc.rejected", description: "KYC Rejected" },
      }),
      prisma.permission.create({
        data: { name: "kyc.verify", description: "Verify KYC Information" },
      }),
      prisma.permission.create({
        data: { name: "kyc.reject", description: "Reject KYC Information" },
      }),
      
      // Commission permissions
      prisma.permission.create({
        data: { name: "commissions.view", description: "View Commissions" },
      }),
      prisma.permission.create({
        data: { name: "commissions.manage", description: "Manage Commissions" },
      }),
      prisma.permission.create({
        data: { name: "commissions.reports", description: "View Commission Reports" },
      }),
    ]);

    console.log('Created permissions:', permissions.length);
    console.log('Base data seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding base data:', error);
    throw error;
  }
}

async function seedUserData() {
  try {
    console.log('Starting user data seeding...');
    
    // Read the User.json file
    const userDataPath = path.join(__dirname, '../User.json');
    const userData = JSON.parse(fs.readFileSync(userDataPath, 'utf8'));
    
    console.log(`Found ${userData.length} users to seed`);
    
    // Process each user
    for (const user of userData) {
      // Convert date strings to Date objects
      const dob = new Date(user.dob);
      const joinedDate = new Date(user.joinedDate);
      
      // Map role and status to enum values
      const role = mapUserRole(user.role);
      const status = mapUserStatus(user.status);
      
      // Create or update the user
      await prisma.user.upsert({
        where: { id: user.id },
        update: {
          memberId: user.memberId,
          firstName: user.firstName,
          lastName: user.lastName,
          nrcPassportNumber: user.nrcPassportNumber,
          nrcFrontImage: user.nrcFrontImage,
          nrcBackImage: user.nrcBackImage,
          nrcPdfDocument: user.nrcPdfDocument,
          residentialAddress: user.residentialAddress,
          gender: user.gender,
          dob: dob,
          primaryContact: user.primaryContact,
          email: user.email,
          joinedDate: joinedDate,
          status: status,
          role: role,
          password: user.password || 'defaultPassword123', // Set a default password if none provided
          clerkUserId: user.clerkUserId,
          twoFactorEnabled: user.twoFactorEnabled,
          twoFactorSecret: user.twoFactorSecret,
        },
        create: {
          id: user.id,
          memberId: user.memberId,
          firstName: user.firstName,
          lastName: user.lastName,
          nrcPassportNumber: user.nrcPassportNumber,
          nrcFrontImage: user.nrcFrontImage,
          nrcBackImage: user.nrcBackImage,
          nrcPdfDocument: user.nrcPdfDocument,
          residentialAddress: user.residentialAddress,
          gender: user.gender,
          dob: dob,
          primaryContact: user.primaryContact,
          email: user.email,
          joinedDate: joinedDate,
          status: status,
          role: role,
          password: user.password || 'defaultPassword123', // Set a default password if none provided
          clerkUserId: user.clerkUserId,
          twoFactorEnabled: user.twoFactorEnabled,
          twoFactorSecret: user.twoFactorSecret,
        },
      });
      
      console.log(`Processed user: ${user.firstName} ${user.lastName} (ID: ${user.id})`);
    }
    
    console.log('User data seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding user data:', error);
    throw error;
  }
}

async function main() {
  try {
    // First seed base data
    await seedBaseData();
    
    // Then seed user data
    await seedUserData();
    
    console.log('All seeding completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  }); 