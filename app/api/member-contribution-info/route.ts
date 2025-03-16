import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth} from '@clerk/nextjs/server'

export async function GET() {
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
        clerkUserId:true,
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get the user's cooperative membership and the associated monthly contribution
    const cooperativeMembership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: 'APPROVED', // Only consider approved memberships
      },
      include: {
        cooperative: {
          select: {
            monthlyContribution: true,
            name: true,
          }
        }
      }
    });

    // Check if the user has any pending cooperative membership requests
    const pendingMembership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: 'PENDING', // Check for pending memberships
      },
      include: {
        cooperative: {
          select: {
            name: true,
          }
        }
      }
    });

    // Get the user's last paid contribution
    const lastContribution = await prisma.contribution.findFirst({
      where: {
        userId: user.id,
        status: 'Approved',
      },
      orderBy: {
        contributionDate: 'desc'
      }
    });

    return NextResponse.json({
      monthlyContribution: cooperativeMembership?.cooperative?.monthlyContribution || 0,
      cooperativeName: cooperativeMembership?.cooperative?.name || null,
      lastPaidMonth: lastContribution?.contributionDate || new Date(),
      lastContribution,
      hasPendingMembership: !!pendingMembership,
      pendingCooperativeName: pendingMembership?.cooperative?.name || null
    });
  } catch (error) {
    console.error('Error fetching member contribution info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contribution information' },
      { status: 500 }
    );
  }
} 