import { NextResponse } from 'next/server'
import { prisma } from "@/lib/prisma"
import { hash } from 'bcryptjs'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, firstName, lastName, nrcPassportNumber, residentialAddress, gender, dob, primaryContact } = body

    if (!email || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 })
    }

    // Create user
    const hashedPassword = await hash(password, 12)
    const memberId = `MEM${Date.now()}`

    const user = await prisma.user.create({
      data: {
        memberId,
        email,
        password: hashedPassword,
        firstName,
        lastName,
        nrcPassportNumber,
        nrcPassportImage: "",
        residentialAddress,
        gender,
        dob: new Date(dob),
        primaryContact,
        status: 'PENDING',
        role: 'MEMBER',
      },
    })

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      user: userWithoutPassword
    }, { status: 201 })

  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json({ 
      error: 'Registration failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

