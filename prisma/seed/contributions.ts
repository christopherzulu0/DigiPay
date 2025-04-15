import { PrismaClient } from '@prisma/client'
import type { Prisma } from '@prisma/client'

const prisma = new PrismaClient()

export const contributions: Array<{
    user: { connect: { id: number } }
    amount: number
    contributionDate: Date
    paymentMethod: string
    status: string
    approvedBy?: { connect: { id: number } }
    approvedAt?: Date
    notes?: string
    transaction: { connect: { id: string } }
    remainingAmount?: number
    nextPaymentAmount?: number
    nextPaymentDate?: Date
    cooperative: { connect: { id: number } }
}> = [
    {
        user: { connect: { id: 1 } },
        amount: 1000.00,
        contributionDate: new Date('2024-01-01'),
        paymentMethod: 'BANK_TRANSFER',
        status: 'APPROVED',
        approvedBy: { connect: { id: 1 } },
        approvedAt: new Date('2024-01-01'),
        notes: 'First contribution',
        transaction: { connect: { id: '1' } },
        remainingAmount: 0.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-01'),
        cooperative: { connect: { id: 1 } }
    },
    {
        user: { connect: { id: 2 } },
        amount: 2000.00,
        contributionDate: new Date('2024-01-02'),
        paymentMethod: 'MOBILE_MONEY',
        status: 'PENDING',
        notes: 'Second contribution',
        transaction: { connect: { id: '2' } },
        remainingAmount: 2000.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-02'),
        cooperative: { connect: { id: 1 } }
    },
    {
        user: { connect: { id: 3 } },
        amount: 3000.00,
        contributionDate: new Date('2024-01-03'),
        paymentMethod: 'BANK_TRANSFER',
        status: 'APPROVED',
        approvedBy: { connect: { id: 1 } },
        approvedAt: new Date('2024-01-03'),
        notes: 'Third contribution',
        transaction: { connect: { id: '3' } },
        remainingAmount: 1000.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-03'),
        cooperative: { connect: { id: 2 } }
    },
    {
        user: { connect: { id: 4 } },
        amount: 4000.00,
        contributionDate: new Date('2024-01-04'),
        paymentMethod: 'MOBILE_MONEY',
        status: 'PENDING',
        notes: 'Fourth contribution',
        transaction: { connect: { id: '4' } },
        remainingAmount: 4000.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-04'),
        cooperative: { connect: { id: 2 } }
    },
    {
        user: { connect: { id: 5 } },
        amount: 5000.00,
        contributionDate: new Date('2024-01-05'),
        paymentMethod: 'BANK_TRANSFER',
        status: 'APPROVED',
        approvedBy: { connect: { id: 1 } },
        approvedAt: new Date('2024-01-05'),
        notes: 'Fifth contribution',
        transaction: { connect: { id: '5' } },
        remainingAmount: 2000.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-05'),
        cooperative: { connect: { id: 3 } }
    },
    {
        user: { connect: { id: 6 } },
        amount: 6000.00,
        contributionDate: new Date('2024-01-06'),
        paymentMethod: 'MOBILE_MONEY',
        status: 'PENDING',
        notes: 'Sixth contribution',
        transaction: { connect: { id: '6' } },
        remainingAmount: 6000.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-06'),
        cooperative: { connect: { id: 3 } }
    },
    {
        user: { connect: { id: 7 } },
        amount: 7000.00,
        contributionDate: new Date('2024-01-07'),
        paymentMethod: 'BANK_TRANSFER',
        status: 'APPROVED',
        approvedBy: { connect: { id: 1 } },
        approvedAt: new Date('2024-01-07'),
        notes: 'Seventh contribution',
        transaction: { connect: { id: '7' } },
        remainingAmount: 3000.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-07'),
        cooperative: { connect: { id: 4 } }
    },
    {
        user: { connect: { id: 8 } },
        amount: 8000.00,
        contributionDate: new Date('2024-01-08'),
        paymentMethod: 'MOBILE_MONEY',
        status: 'PENDING',
        notes: 'Eighth contribution',
        transaction: { connect: { id: '8' } },
        remainingAmount: 8000.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-08'),
        cooperative: { connect: { id: 4 } }
    },
    {
        user: { connect: { id: 9 } },
        amount: 9000.00,
        contributionDate: new Date('2024-01-09'),
        paymentMethod: 'BANK_TRANSFER',
        status: 'APPROVED',
        approvedBy: { connect: { id: 1 } },
        approvedAt: new Date('2024-01-09'),
        notes: 'Ninth contribution',
        transaction: { connect: { id: '9' } },
        remainingAmount: 4000.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-09'),
        cooperative: { connect: { id: 5 } }
    },
    {
        user: { connect: { id: 10 } },
        amount: 10000.00,
        contributionDate: new Date('2024-01-10'),
        paymentMethod: 'MOBILE_MONEY',
        status: 'PENDING',
        notes: 'Tenth contribution',
        transaction: { connect: { id: '10' } },
        remainingAmount: 10000.00,
        nextPaymentAmount: 1000.00,
        nextPaymentDate: new Date('2024-02-10'),
        cooperative: { connect: { id: 5 } }
    }
]

async function main() {
    console.log(`Start seeding...`)
    
    // Clear existing data
    await prisma.contribution.deleteMany()
    await prisma.transaction.deleteMany()
    
    // Create all transactions and contributions
    for (const contribution of contributions) {
        const transaction = await prisma.transaction.create({
            data: {
                id: contribution.transaction.connect.id,
                referenceNumber: `CONT-${contribution.transaction.connect.id}`,
                amount: contribution.amount,
                status: contribution.status,
                type: contribution.paymentMethod,
                createdAt: contribution.contributionDate,
                updatedAt: contribution.contributionDate
            }
        })
        console.log(`Created transaction with id: ${transaction.id}`)

        // Then create the contribution with the transaction's ID
        const createdContribution = await prisma.contribution.create({
            data: {
                user: { connect: { id: contribution.user.connect.id } },
                amount: contribution.amount,
                contributionDate: contribution.contributionDate,
                paymentMethod: contribution.paymentMethod,
                status: contribution.status,
                approvedBy: contribution.approvedBy ? { connect: { id: contribution.approvedBy.connect.id } } : undefined,
                approvedAt: contribution.approvedAt,
                notes: contribution.notes,
                transaction: { connect: { id: contribution.transaction.connect.id } },
                remainingAmount: contribution.remainingAmount,
                nextPaymentAmount: contribution.nextPaymentAmount,
                nextPaymentDate: contribution.nextPaymentDate,
                cooperative: { connect: { id: contribution.cooperative.connect.id } }
            }
        })
        console.log(`Created contribution with id: ${createdContribution.id}`)
    }
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })