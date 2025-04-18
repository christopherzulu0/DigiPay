import type { NextRequest } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    // Parse the request body
    const body = await request.json()
    console.log("Request body:", body)

    // Process each bank record
    const results = await Promise.all(
      body.map(async (bank: any) => {
        console.log("Processing bank:", bank)
        
        try {
          // Check if bank already exists
          const existingBank = await prisma.bank.findUnique({
            where: { id: bank.id }
          })

          if (existingBank) {
            console.log(`Bank with id ${bank.id} already exists, skipping...`)
            return {
              status: 'skipped',
              message: `Bank with id ${bank.id} already exists`,
              bank: existingBank
            }
          }

          // Create new bank record
          const newBank = await prisma.bank.create({
            data: {
              name: bank.name,
              code: bank.code,
              logo: bank.logo,
              status: bank.status || "ACTIVE",
              createdAt: bank.createdAt ? new Date(bank.createdAt) : new Date(),
              updatedAt: bank.updatedAt ? new Date(bank.updatedAt) : new Date(),
            }
          })

          return {
            status: 'created',
            message: 'Bank created successfully',
            bank: newBank
          }
        } catch (error) {
          console.error(`Error processing bank ${bank.id}:`, error)
          return {
            status: 'error',
            message: `Failed to process bank ${bank.id}`,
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
        message: `Processed ${body.length} bank records`,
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
    console.error("Error processing bank records:", error)
    return Response.json(
      {
        error: "Failed to process bank records",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
} 