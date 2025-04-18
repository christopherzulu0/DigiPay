import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  try {
    // Create transaction types
    const transactionTypes = await Promise.all([
      prisma.transactionType.create({
        data: {
          name: 'CONTRIBUTION'
        }
      }),
      prisma.transactionType.create({
        data: {
          name: 'LOAN_PAYMENT'
        }
      })
    ])

    // Create loan categories
    const loanCategories = await Promise.all([
      prisma.loanCategory.create({
        data: {
          name: 'Personal Loans'
        }
      }),
      prisma.loanCategory.create({
        data: {
          name: 'Business Loans'
        }
      })
    ])

    // Create loan products
    const loans = await Promise.all([
      prisma.loan.create({
        data: {
          name: 'Personal Loan',
          amount: 5000,
          duration: 12,
          percentage: 5.5,
          category: { connect: { id: loanCategories[0].id } }
        }
      }),
      prisma.loan.create({
        data: {
          name: 'Education Loan',
          amount: 15000,
          duration: 24,
          percentage: 6.5,
          category: { connect: { id: loanCategories[0].id } }
        }
      }),
      prisma.loan.create({
        data: {
          name: 'Business Loan',
          amount: 25000,
          duration: 36,
          percentage: 7.5,
          category: { connect: { id: loanCategories[1].id } }
        }
      })
    ])

    // Create banks
    const banks = await Promise.all([
      prisma.bank.create({
        data: {
          name: 'ZANACO',
          sortCode: '011001'
        }
      }),
      prisma.bank.create({
        data: {
          name: 'Stanbic Bank',
          sortCode: '040001'
        }
      })
    ])

    // Create global settings
    const settings = await prisma.globalSetting.create({
      data: {
        key: 'DEFAULT_INTEREST_RATE',
        value: '5.5'
      }
    })

    // Create test user
    const user = await prisma.user.create({
      data: {
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
        password: 'hashed_password_here', // In production, use proper password hashing
        memberId: 'ADMIN001',
        nrcPassportNumber: '123456/78/9',
        residentialAddress: '123 Admin Street',
        gender: 'MALE',
        dob: new Date('1990-01-01'),
        primaryContact: '0971234567'
      }
    })

    // Create cooperative
    const cooperative = await prisma.cooperative.create({
      data: {
        name: 'Test Cooperative',
        description: 'A test cooperative for development',
        groupRules: 'Standard cooperative rules apply',
        monthlyContribution: 1000.00,
        createdBy: { connect: { id: user.id } }
      }
    })

    // Create bank account
    const bankAccount = await prisma.bankAccount.create({
      data: {
        accountNumber: '1234567890',
        accountName: 'Test Cooperative Account',
        bank: { connect: { id: banks[0].id } },
        user: { connect: { id: user.id } }
      }
    })

    // Create mobile money account
    const mobileMoneyAccount = await prisma.mobileMoneyAccount.create({
      data: {
        provider: 'MTN',
        user: { connect: { id: user.id } }
      }
    })

    // Create sample contributions
    const contributions = await Promise.all([
      prisma.contribution.create({
        data: {
          user: { connect: { id: user.id } },
          cooperative: { connect: { id: cooperative.id } },
          amount: 1000.00,
          contributionDate: new Date(),
          paymentMethod: 'BANK_TRANSFER',
          status: 'APPROVED',
          notes: 'Monthly contribution',
          accountTransaction: {
            create: {
              amount: 1000.00,
              transactionType: { connect: { id: transactionTypes[0].id } },
              referenceNumber: `REF${Date.now()}1`,
              user: { connect: { id: user.id } }
            }
          }
        }
      }),
      prisma.contribution.create({
        data: {
          user: { connect: { id: user.id } },
          cooperative: { connect: { id: cooperative.id } },
          amount: 500.00,
          contributionDate: new Date(),
          paymentMethod: 'MOBILE_MONEY',
          status: 'PENDING',
          notes: 'Mobile money contribution',
          accountTransaction: {
            create: {
              amount: 500.00,
              transactionType: { connect: { id: transactionTypes[0].id } },
              referenceNumber: `REF${Date.now()}2`,
              user: { connect: { id: user.id } }
            }
          }
        }
      })
    ])

    console.log('Backup data seeded successfully:')
    console.log('- Transaction Types:', transactionTypes.length)
    console.log('- Loan Categories:', loanCategories.length)
    console.log('- Loans:', loans.length)
    console.log('- Banks:', banks.length)
    console.log('- Global Settings:', settings)
    console.log('- User:', user)
    console.log('- Cooperative:', cooperative)
    console.log('- Bank Account:', bankAccount)
    console.log('- Mobile Money Account:', mobileMoneyAccount)
    console.log('- Contributions:', contributions.length)

  } catch (error) {
    console.error('Error seeding backup data:', error)
    throw error
  }
}

main()
  .catch((e) => {
    console.error('Failed to seed backup data:', e)
    process.exit(1)
  })
  .finally(async () => {
    console.log('Backup seeding completed.')
    await prisma.$disconnect()
  }) 