import { type NextRequest, NextResponse } from "next/server"

import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { auth } from "@clerk/nextjs/server"

// Generate a unique reference number for transactions
function generateReferenceNumber(): string {
  const prefix = 'CONT'
  const timestamp = Date.now().toString()
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `${prefix}${timestamp}${random}`
}

// Schema for validating contribution data
const ContributionSchema = z.object({
  id: z.number().optional(),
  userId: z.number(),
  amount: z.number().positive(),
  contributionDate: z.string().refine((date) => {
    const parsed = new Date(date)
    return !isNaN(parsed.getTime()) && parsed.getFullYear() < 9999
  }, "Invalid date format. Use YYYY-MM-DD format and ensure year is less than 9999"),
  paymentMethod: z.string(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
  notes: z.string().optional(),
  approvedById: z.number().optional(),
  approvedAt: z
    .string()
    .optional()
    .refine((date) => {
      if (!date) return true
      const parsed = new Date(date)
      return !isNaN(parsed.getTime()) && parsed.getFullYear() < 9999
    }, "Invalid date format for approvedAt. Use YYYY-MM-DD format and ensure year is less than 9999"),
})

export async function GET() {
  try {
    const session = await auth()
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch all necessary data for the template
    const [contributions, cooperatives, transactionTypes] = await Promise.all([
      prisma.contribution.findMany({
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          },
          cooperative: {
            select: {
              name: true,
              id: true
            }
          },
          accountTransaction: {
            select: {
              referenceNumber: true,
              transactionType: {
                select: {
                  name: true
                }
              }
            }
          }
        },
        orderBy: {
          contributionDate: 'desc'
        }
      }),
      prisma.cooperative.findMany({
        select: {
          id: true,
          name: true
        }
      }),
      prisma.transactionType.findMany({
        select: {
          id: true,
          name: true
        }
      })
    ])

    // Format the data for the template
    const templateData = contributions.map(contribution => ({
      id: contribution.id,
      userId: contribution.userId,
      userName: `${contribution.user.firstName} ${contribution.user.lastName}`,
      userEmail: contribution.user.email,
      cooperativeId: contribution.cooperativeId,
      cooperativeName: contribution.cooperative?.name || '',
      amount: contribution.amount,
      contributionDate: contribution.contributionDate,
      paymentMethod: contribution.paymentMethod,
      status: contribution.status,
      notes: contribution.notes || '',
      approvedById: contribution.approvedById || '',
      approvedAt: contribution.approvedAt || '',
      referenceNumber: contribution.accountTransaction.length > 0 
        ? contribution.accountTransaction[0].referenceNumber 
        : '',
      transactionType: contribution.accountTransaction.length > 0 
        ? contribution.accountTransaction[0].transactionType.name 
        : ''
    }))

    // Add metadata for the template
    const metadata = {
      cooperatives: cooperatives.map(coop => ({
        id: coop.id,
        name: coop.name
      })),
      transactionTypes: transactionTypes.map(type => ({
        id: type.id,
        name: type.name
      }))
    }

    return NextResponse.json({
      templateData,
      metadata
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch contributions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { records, mode } = await request.json()

    if (!records || !Array.isArray(records)) {
      return NextResponse.json({ error: 'Invalid request format' }, { status: 400 })
    }

    const results = {
      successful: 0,
      failed: 0,
      details: [] as Array<{ success: boolean; error?: string; record: any }>
    }

    // Process records in smaller batches to avoid transaction timeouts
    const batchSize = 1 // Process one record at a time to ensure reliability
    for (let i = 0; i < records.length; i += batchSize) {
      const batch = records.slice(i, i + batchSize)
      
      // Process each record in the batch
      for (const record of batch) {
        try {
          // Validate required fields
          if (!record.userId || !record.amount) {
            throw new Error('Missing required fields: userId and amount are required')
          }

          // Check if contribution exists
          const existingContribution = record.id 
            ? await prisma.contribution.findUnique({
                where: { id: parseInt(record.id) }
              })
            : null

          if (existingContribution && mode === 'upsert') {
            // Update existing contribution
            await prisma.contribution.update({
              where: { id: existingContribution.id },
              data: {
                amount: parseFloat(record.amount),
                contributionDate: record.contributionDate ? new Date(record.contributionDate) : new Date(),
                paymentMethod: record.paymentMethod || 'BANK_TRANSFER',
                status: record.status || 'PENDING',
                notes: record.notes || ''
              }
            })
            
            results.successful++
            results.details.push({ 
              success: true, 
              record: { ...record, id: existingContribution.id } 
            })
          } else if (!existingContribution) {
            // Create new contribution with transaction in a single transaction
            const result = await prisma.$transaction(async (tx) => {
              // Create transaction first
              const transaction = await tx.transaction.create({
                data: {
                  id: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
                  referenceNumber: generateReferenceNumber(),
                  amount: parseFloat(record.amount),
                  status: record.status || 'PENDING',
                  type: record.paymentMethod || 'BANK_TRANSFER',
                  createdAt: record.contributionDate ? new Date(record.contributionDate) : new Date(),
                  updatedAt: record.contributionDate ? new Date(record.contributionDate) : new Date()
                }
              })

              // Create account transaction
              const accountTransaction = await tx.accountTransaction.create({
                data: {
                  amount: parseFloat(record.amount),
                  transactionType: {
                    connectOrCreate: {
                      where: { name: "CREDIT" },
                      create: { name: "CREDIT" }
                    }
                  },
                  transactionDate: record.contributionDate ? new Date(record.contributionDate) : new Date(),
                  referenceNumber: transaction.referenceNumber,
                  user: {
                    connect: { id: parseInt(record.userId) }
                  }
                }
              })

              // Then create contribution
              const contribution = await tx.contribution.create({
                data: {
                  user: {
                    connect: { id: parseInt(record.userId) }
                  },
                  amount: parseFloat(record.amount),
                  contributionDate: record.contributionDate ? new Date(record.contributionDate) : new Date(),
                  paymentMethod: record.paymentMethod || 'BANK_TRANSFER',
                  status: record.status || 'PENDING',
                  notes: record.notes || '',
                  cooperative: record.cooperativeId ? {
                    connect: { id: parseInt(record.cooperativeId) }
                  } : undefined,
                  transaction: {
                    connect: { id: transaction.id }
                  },
                  accountTransaction: {
                    connect: { id: accountTransaction.id }
                  }
                }
              })

              return { contribution, transaction, accountTransaction }
            }, {
              timeout: 60000000, // Increase to 60 seconds
              maxWait: 20000000 // Adjust as needed
            })

            results.successful++
            results.details.push({ 
              success: true, 
              record: { ...record, id: result.contribution.id } 
            })
          }
        } catch (error) {
          results.failed++
          results.details.push({
            success: false,
            error: error instanceof Error 
              ? `Row ${record.id || 'New'}: ${error.message}`
              : 'Unknown error occurred',
            record
          })
        }
      }
    }

    return NextResponse.json({
      success: true,
      results
    })
  } catch (error) {
    console.error('Import error:', error)
    return NextResponse.json(
      { error: 'Failed to process import' },
      { status: 500 }
    )
  }
}

