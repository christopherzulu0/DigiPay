import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

// Schema for validating dependent data
const DependentSchema = z.object({
  dependentMemberId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  nrcPassportBirthRecordNumber: z.string(),
  relationship: z.string(),
  residentialAddress: z.string(),
  gender: z.string(),
  dob: z.string(),
  primaryContact: z.string(),
  email: z.string().email().optional(),
  memberMemberId: z.string()
})

// GET route to export all dependents
export async function GET() {
  try {
    const { userId } = auth()
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Fetch all dependents with their associated member data
    const dependents = await prisma.dependent.findMany({
      include: {
        member: true
      }
    })

    // Transform the data for export
    const exportData = dependents.map(dependent => ({
      dependentMemberId: dependent.dependentMemberId,
      firstName: dependent.firstName,
      lastName: dependent.lastName,
      nrcPassportBirthRecordNumber: dependent.nrcPassportBirthRecordNumber,
      relationship: dependent.relationship,
      residentialAddress: dependent.residentialAddress,
      gender: dependent.gender,
      dob: dependent.dob.toISOString().split('T')[0],
      primaryContact: dependent.primaryContact,
      email: dependent.email || '',
      memberMemberId: dependent.memberMemberId
    }))

    return NextResponse.json(exportData)
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json(
      { error: 'Failed to export dependents' },
      { status: 500 }
    )
  }
}

// POST route to import dependents
export async function POST(request: NextRequest) {
  try {
    const { userId } = auth()
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { records } = await request.json()

    if (!Array.isArray(records)) {
      return NextResponse.json(
        { error: 'Invalid import data format' },
        { status: 400 }
      )
    }

    const results = {
      successful: 0,
      failed: 0,
      details: [] as Array<{
        success: boolean
        error?: string
        record: any
      }>
    }

    // Process each record
    for (const record of records) {
      try {
        // Validate the record
        const validatedData = DependentSchema.parse(record)

        // Check if member exists
        const member = await prisma.member.findUnique({
          where: { memberId: validatedData.memberMemberId }
        })

        if (!member) {
          throw new Error(`Member with ID ${validatedData.memberMemberId} not found`)
        }

        // Check if dependent already exists
        const existingDependent = await prisma.dependent.findUnique({
          where: { dependentMemberId: validatedData.dependentMemberId }
        })

        if (existingDependent) {
          // Update existing dependent
          await prisma.dependent.update({
            where: { dependentMemberId: validatedData.dependentMemberId },
            data: {
              firstName: validatedData.firstName,
              lastName: validatedData.lastName,
              nrcPassportBirthRecordNumber: validatedData.nrcPassportBirthRecordNumber,
              relationship: validatedData.relationship,
              residentialAddress: validatedData.residentialAddress,
              gender: validatedData.gender,
              dob: new Date(validatedData.dob),
              primaryContact: validatedData.primaryContact,
              email: validatedData.email,
              memberMemberId: validatedData.memberMemberId
            }
          })
        } else {
          // Create new dependent
          await prisma.dependent.create({
            data: {
              dependentMemberId: validatedData.dependentMemberId,
              firstName: validatedData.firstName,
              lastName: validatedData.lastName,
              nrcPassportBirthRecordNumber: validatedData.nrcPassportBirthRecordNumber,
              relationship: validatedData.relationship,
              residentialAddress: validatedData.residentialAddress,
              gender: validatedData.gender,
              dob: new Date(validatedData.dob),
              primaryContact: validatedData.primaryContact,
              email: validatedData.email,
              memberMemberId: validatedData.memberMemberId
            }
          })
        }

        results.successful++
        results.details.push({
          success: true,
          record
        })
      } catch (error) {
        results.failed++
        results.details.push({
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred',
          record
        })
      }
    }

    return NextResponse.json({
      success: true,
      results
    })
  } catch (error) {
    console.error('Import error:', error)
    return NextResponse.json(
      { error: 'Failed to import dependents' },
      { status: 500 }
    )
  }
} 