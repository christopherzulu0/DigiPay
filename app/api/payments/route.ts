import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
    const payments = await prisma.accountTransaction.findMany({
      where: {
        transactionType: {
          name: 'LOAN_PAYMENT'
        }
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        loanApplication: {
          select: {
            loanType: true
          }
        }
      },
      orderBy: {
        transactionDate: 'desc'
      }
    })

    const formattedPayments = payments.map(payment => ({
      id: payment.id,
      date: payment.transactionDate.toISOString(),
      amount: payment.amount,
      status: 'PARTIALY_PAID', // Assuming all transactions in the database are paid
      loanId: payment.loanApplicationId,
      loanName: payment.loanApplication?.loanType || 'Unknown',
      userName: `${payment.user.firstName} ${payment.user.lastName}`
    }))

    return NextResponse.json(formattedPayments)
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 })
  }
}
