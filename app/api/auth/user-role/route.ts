import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'

export async function GET() {
  try {
    const session = await auth()
    
    if (!session || !session.userId) {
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

    // Only allow ADMIN or MEMBER roles
    if (user.role !== 'ADMIN' && user.role !== 'MEMBER' && user.role !== 'KYC_APPROVER' && user.role !== 'LOAN_APPROVER'  && user.role !=='CONTRIBUTION_APPROVER') {
      return NextResponse.json(
        { error: 'Forbidden: Insufficient permissions' },
        { status: 403 }
      )
    }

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