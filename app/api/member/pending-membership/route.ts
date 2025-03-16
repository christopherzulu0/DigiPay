import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';

export async function GET() {
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the current user
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId
      },
      select: {
        id: true
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if the user has any pending cooperative membership requests
    const pendingMembership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: 'PENDING', // Check for pending memberships
      },
      select: {
        joinedDate: true,
        cooperative: {
          select: {
            id: true,
            name: true,
            description: true,
            monthlyContribution: true,
          }
        }
      }
    });

    return NextResponse.json({
      hasPendingMembership: !!pendingMembership,
      pendingMembership: pendingMembership ? {
        cooperativeId: pendingMembership.cooperative.id,
        cooperativeName: pendingMembership.cooperative.name,
        description: pendingMembership.cooperative.description,
        monthlyContribution: pendingMembership.cooperative.monthlyContribution,
        requestDate: pendingMembership.joinedDate
      } : null
    });
  } catch (error) {
    console.error('Error checking pending membership:', error);
    return NextResponse.json(
      { error: 'Failed to check pending membership' },
      { status: 500 }
    );
  }
} 