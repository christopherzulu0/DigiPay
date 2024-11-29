import { NextResponse } from 'next/server'
import { prisma } from "@/lib/prisma"
import { hash } from 'bcryptjs'
import { RegistrationData } from '@/app/lib/auth/interfaces'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = await request.json() as RegistrationData
    console.log('Received registration data:', body)

    if (!body.email || !body.password) {
      console.log('Missing required fields')
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email }
    })

    if (existingUser) {
      console.log('User already exists:', body.email)
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    // Create user
    const hashedPassword = await hash(body.password, 12)
    const memberId = `MEM${Date.now()}`

    const user = await prisma.user.create({
      data: {
        memberId,
        email: body.email,
        password: hashedPassword,
        firstName: body.firstName,
        lastName: body.lastName,
        nrcPassportNumber: body.nrcPassportNumber,
        nrcPassportImage: Buffer.from(''),
        residentialAddress: body.residentialAddress,
        gender: body.gender,
        dob: new Date(body.dob),
        primaryContact: body.primaryContact,
        status: 'Active',
        role: 'MEMBER',
      },
    })

    console.log('User created successfully:', user.email)

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      user: userWithoutPassword
    }, { 
      status: 201,
      headers: {
        'Content-Control': 'no-store',
        'Content-Type': 'application/json'
      }
    })

  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json({ 
      error: 'Registration failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { 
      status: 500,
      headers: {
        'Content-Type': 'application/json'
      }
    })
  }
}

