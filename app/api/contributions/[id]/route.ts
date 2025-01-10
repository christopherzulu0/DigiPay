import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {auth} from "@clerk/nextjs/server";

// Function to fetch user data from the database
async function getUserData(clerkUserId: string) {
  const user = await prisma.user.findUnique({
    where: {
      clerkUserId,
    },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      memberId: true,
      status: true,
      role: true,
      joinedDate: true,
    },
  });
  return user;
}


export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    //Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session.userId
      },
      select:{
        role:true,
      }
    })

    const contributionId = parseInt(params.id);
    if (isNaN(contributionId)) {
      return NextResponse.json({ error: "Invalid contribution ID" }, { status: 400 });
    }

    // Fetch the contribution
    const contribution = await prisma.contribution.findUnique({
      where: { id: contributionId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            memberId: true
          }
        },
        accountTransaction: {
          select: {
            referenceNumber: true
          }
        },
        approvedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        allocations: true,
        goal: true
      }
    });

    if (!contribution) {
      return NextResponse.json({ error: "Contribution not found" }, { status: 404 });
    }

    // Check if user has access to this contribution
    const userId = parseInt(token.id);


    if (user?.role !== 'ADMIN' && contribution.userId !== userId) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    return NextResponse.json(contribution);
  } catch (error) {
    console.error('Error fetching contribution:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contribution' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    //Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session.userId
      },
      select:{
        role:true,
      }
    })


    if (user?.role !== 'ADMIN') {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const contributionId = parseInt(params.id);
    if (isNaN(contributionId)) {
      return NextResponse.json({ error: "Invalid contribution ID" }, { status: 400 });
    }

    const body = await request.json();
    const { status, allocations, remainingAmount } = body;

    // Fetch the contribution
    const contribution = await prisma.contribution.findUnique({
      where: { id: contributionId },
      include: { user: true }
    });

    if (!contribution) {
      return NextResponse.json({ error: "Contribution not found" }, { status: 404 });
    }

    // Update the contribution and create allocation records
    const updatedContribution = await prisma.$transaction(async (tx) => {
      // Update the contribution
      const updated = await tx.contribution.update({
        where: { id: contributionId },
        data: {
          status,
          approvedById: parseInt(token.id),
          approvedAt: new Date(),
          remainingAmount,
        },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              memberId: true,
            }
          },
          accountTransaction: true,
          approvedBy: {
            select: {
              firstName: true,
              lastName: true
            }
          },
          allocations: true,
          goal: true
        }
      });

      // Create ContributionAllocation records
      if (allocations && allocations.length > 0) {
        await tx.contributionAllocation.createMany({
          data: allocations.map(alloc => ({
            contributionId: updated.id,
            month: new Date(alloc.month),
            amount: alloc.amount,
          }))
        });
      }

      return updated;
    });

    return NextResponse.json(updatedContribution);
  } catch (error) {
    console.error('Error updating contribution:', error);
    return NextResponse.json(
      { error: 'Failed to update contribution' },
      { status: 500 }
    );
  }
}

