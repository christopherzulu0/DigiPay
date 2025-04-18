import type { NextRequest } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    // Parse the request body
    const body = await request.json()
    console.log("Request body:", body)

    // Process each KYC record
    const results = await Promise.all(
      body.map(async (kyc: any) => {
        console.log("Processing KYC:", kyc)
        
        try {
          // Check if KYC already exists
          const existingKyc = await prisma.kYC.findUnique({
            where: { id: kyc.id }
          })

          if (existingKyc) {
            console.log(`KYC with id ${kyc.id} already exists, skipping...`)
            return {
              status: 'skipped',
              message: `KYC with id ${kyc.id} already exists`,
              kyc: existingKyc
            }
          }

          // Create new KYC record
          const newKyc = await prisma.kYC.create({
            data: {
              userId: kyc.userId, 
              status: kyc.status || "PENDING",
              createdAt: kyc.createdAt ? new Date(kyc.createdAt) : new Date(),
              updatedAt: kyc.updatedAt ? new Date(kyc.updatedAt) : new Date(),
              idType: kyc.idType,
              idNumber: kyc.idNumber,
              idImage: kyc.idImage || null,
              employmentStatus: kyc.employmentStatus || null,
              employerName: kyc.employerName || null,
              employmentDuration: kyc.employmentDuration || null,
              annualIncome: kyc.annualIncome || null,
              payslips: kyc.payslips || [],
              bankStatements: kyc.bankStatements || [],
              additionalIncomeSources: kyc.additionalIncomeSources || null,
              verifiedDate: kyc.verifiedDate ? new Date(kyc.verifiedDate) : null,
              rejectedDate: kyc.rejectedDate ? new Date(kyc.rejectedDate) : null,
            }
          })

          return {
            status: 'created',
            message: 'KYC created successfully',
            kyc: newKyc
          }
        } catch (error) {
          console.error(`Error processing KYC ${kyc.id}:`, error)
          return {
            status: 'error',
            message: `Failed to process KYC ${kyc.id}`,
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
        message: `Processed ${body.length} KYC records`,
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
    console.error("Error processing KYC records:", error)
    return Response.json(
      {
        error: "Failed to process KYC records",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
} 