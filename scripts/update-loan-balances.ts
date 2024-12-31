import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function updateLoanBalances() {
  try {
    // Get all approved loans that don't have a remaining balance set
    const loans = await prisma.loanApplication.findMany({
      where: {
        status: 'APPROVED',
        remainingBalance: 0
      },
      include: {
        loan: true
      }
    })

    console.log(`Found ${loans.length} loans to update`)

    for (const loan of loans) {
      // Calculate total amount with interest
      const totalAmount = loan.amount * (1 + (loan.loan.percentage / 100))
      
      // Update the loan
      await prisma.loanApplication.update({
        where: { id: loan.id },
        data: {
          remainingBalance: totalAmount,
          amountPaid: 0
        }
      })

      console.log(`Updated loan ${loan.id} with remaining balance of ${totalAmount}`)
    }

    console.log('Successfully updated all loan balances')
  } catch (error) {
    console.error('Error updating loan balances:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateLoanBalances() 