import type { NextRequest } from "next/server"
import { PrismaClient, UserRole } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    // Parse the request body
    const body = await request.json()
    console.log("Request body:", body)

    // Process each user
    const results = await Promise.all(
      body.map(async (user: any) => {
        console.log("Processing user:", user)
        
        try {
          // Check if user already exists
          const existingUser = await prisma.user.findUnique({
            where: { memberId: user.memberId }
          })

          if (existingUser) {
            console.log(`User with memberId ${user.memberId} already exists, skipping...`)
            return {
              status: 'skipped',
              message: `User with memberId ${user.memberId} already exists`,
              user: existingUser
            }
          }

          // Map role to UserRole enum
          const roleMap: Record<string, UserRole> = {
            'ADMIN': UserRole.ADMIN,
            'MEMBER': UserRole.GROUP_MEMBER,
            'GUEST': UserRole.GUEST,
            'KYC_APPROVER': UserRole.KYC_ADMIN,
            'LOAN_APPROVER': UserRole.LOAN_ADMIN
          }

          // Create new user with all required fields
          const newUser = await prisma.user.create({
            data: {
              memberId: user.memberId,
              firstName: user.firstName,
              lastName: user.lastName,
              nrcPassportNumber: user.nrcPassportNumber,
              nrcFrontImage: user.nrcFrontImage,
              nrcBackImage: user.nrcBackImage,
              nrcPdfDocument: user.nrcPdfDocument,
              residentialAddress: user.residentialAddress,
              gender: user.gender,
              dob: new Date(user.dob),
              primaryContact: user.primaryContact,
              status: user.status,
              role: roleMap[user.role] || UserRole.GUEST,
              password: user.password || "defaultPassword123",
              clerkUserId: user.clerkUserId,
              email: user.email,
            }
          })

          // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser
          return {
            status: 'created',
            message: 'User created successfully',
            user: userWithoutPassword
          }
        } catch (error) {
          console.error(`Error processing user ${user.memberId}:`, error)
          return {
            status: 'error',
            message: `Failed to process user ${user.memberId}`,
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
        message: `Processed ${body.length} users`,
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
    console.error("Error processing users:", error)
    return Response.json(
      {
        error: "Failed to process users",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
