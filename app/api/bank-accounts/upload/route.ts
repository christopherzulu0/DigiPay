import type { NextRequest } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    // Parse the request body
    const body = await request.json()
    console.log("Request body:", body)

    // Process each bank account record
    const results = await Promise.all(
      body.map(async (account: any) => {
        console.log("Processing bank account:", account)
        
        try {
          // Check if bank account already exists
          const existingAccount = await prisma.bankAccount.findUnique({
            where: { id: account.id }
          })

          if (existingAccount) {
            console.log(`Bank account with id ${account.id} already exists, skipping...`)
            return {
              status: 'skipped',
              message: `Bank account with id ${account.id} already exists`,
              account: existingAccount
            }
          }

          // Create new bank account record
          const newAccount = await prisma.bankAccount.create({
            data: {
              userId: account.userId,
              bankId: account.bankId,
              accountNumber: account.accountNumber,
              accountName: account.accountName,
              branchCode: account.branchCode,
              branchName: account.branchName,
              status: account.status || "ACTIVE",
              isDefault: account.isDefault || false,
              createdAt: account.createdAt ? new Date(account.createdAt) : new Date(),
              updatedAt: account.updatedAt ? new Date(account.updatedAt) : new Date(),
            }
          })

          return {
            status: 'created',
            message: 'Bank account created successfully',
            account: newAccount
          }
        } catch (error) {
          console.error(`Error processing bank account ${account.id}:`, error)
          return {
            status: 'error',
            message: `Failed to process bank account ${account.id}`,
            error: error instanceof Error ? error.message : String(error)
          }
        }
      })
    )

    // Count results
    const created = results.filter(r => r.status === 'created').length
    const skipped = results.filter(r => r.status === 'skipped').length
    const errors = results.filter(r => r.status === 'error').length

    return Response.json(
      {
        message: `Processed ${body.length} bank account records`,
        summary: {
          created,
          skipped,
          errors
        },
        results
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error processing bank account records:", error)
    return Response.json(
      {
        error: "Failed to process bank account records",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
} 