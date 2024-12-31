import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  try {
    // Delete existing data
    await prisma.loan.deleteMany()
    await prisma.loanCategory.deleteMany()
    await prisma.transactionType.deleteMany()


      // Create default transaction types
  await prisma.transactionType.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: 'CONTRIBUTION'
    }
  });


    // Create loan categories
    const personalCategory = await prisma.loanCategory.create({
      data: {
        name: 'Personal Loans'
      }
    })

    const businessCategory = await prisma.loanCategory.create({
      data: {
        name: 'Business Loans'
      }
    })

    console.log('Created loan categories:', { personalCategory, businessCategory })

    // Create loan types
    const loans = await prisma.loan.createMany({
      data: [
        {
          categoryId: personalCategory.id,
          name: 'Personal Loan - Basic',
          amount: 5000,
          duration: 12,
          percentage: 5.5,
          description: 'Basic personal loan for small expenses'
        },
        {
          categoryId: personalCategory.id,
          name: 'Personal Loan - Premium',
          amount: 15000,
          duration: 24,
          percentage: 6.5,
          description: 'Premium personal loan for larger expenses'
        },
        {
          categoryId: businessCategory.id,
          name: 'Business Startup Loan',
          amount: 25000,
          duration: 36,
          percentage: 7.5,
          description: 'Loan for new business ventures'
        }
      ]
    })

    console.log('Created loans:', loans)
  } catch (error) {
    console.error('Error seeding database:', error)
    throw error
  }
}

main()
  .catch((e) => {
    console.error('Failed to seed database:', e)
    process.exit(1)
  })
  .finally(async () => {
    console.log('Seeding completed.')
    await prisma.$disconnect()
  }) 