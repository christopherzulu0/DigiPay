import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

const VALID_ROLES = ['ADMIN','GROUP_ADMIN', 'GROUP_MEMBER', 'LOAN_ADMIN','KYC_ADMIN',  'CONTRIBUTION_ADMIN','GUEST']

export async function GET() {
  try {
    const session = await auth()
    
    if (!session || !session?.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Validate that the user has a valid role
    if (!VALID_ROLES.includes(user?.role)) {
      return NextResponse.json(
        { error: 'Forbidden: Invalid role' },
        { status: 403 }
      )
    }

    console.log('Returning user role:', user.role)
    return NextResponse.json({
      id: user.id,
      role: user.role,
      clerkUserId: user.clerkUserId
    })
  } catch (error) {
    console.error('Error getting user role:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 