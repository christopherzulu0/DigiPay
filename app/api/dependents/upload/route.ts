import type { NextRequest } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    // Parse the request body
    const body = await request.json()
    console.log("Request body:", body)

    // Process each dependent record
    const results = await Promise.all(
      body.map(async (dependent: any) => {
        console.log("Processing dependent:", dependent)
        
        try {
          // Check if dependent already exists
          const existingDependent = await prisma.dependent.findUnique({
            where: { id: dependent.id }
          })

          if (existingDependent) {
            console.log(`Dependent with id ${dependent.id} already exists, skipping...`)
            return {
              status: 'skipped',
              message: `Dependent with id ${dependent.id} already exists`,
              dependent: existingDependent
            }
          }

          // Create new dependent record
          const newDependent = await prisma.dependent.create({
            data: {
              dependentMemberId: dependent.dependentMemberId,
              userId: dependent.userId,
              firstName: dependent.firstName,
              lastName: dependent.lastName,
              nrcPassportBirthRecordNumber: dependent.nrcPassportBirthRecordNumber,
              nrcPassportBirthRecordImage:dependent.nrcPassportBirthRecordImage ,
              relationship: dependent. relationship,
              residentialAddress:dependent.residentialAddress,
              gender: dependent. gender,
              dob: new Date(dependent.dob),
              primaryContact:dependent.primaryContact,
              email: dependent.email
            }
          })

          return {
            status: 'created',
            message: 'Dependent created successfully',
            dependent: newDependent
          }
        } catch (error) {
          console.error(`Error processing dependent ${dependent.id}:`, error)
          return {
            status: 'error',
            message: `Failed to process dependent ${dependent.id}`,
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
        message: `Processed ${body.length} dependent records`,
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
    console.error("Error processing dependent records:", error)
    return Response.json(
      {
        error: "Failed to process dependent records",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
} 