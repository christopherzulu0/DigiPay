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
        id:true,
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



    if (user?.role !== 'ADMIN' && contribution.userId !== user?.id) {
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
        id:true,
        role:true,
      }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if user has appropriate role
    if (user?.role !== 'ADMIN' && user?.role !== 'CONTRIBUTION_APPROVER') {
      return NextResponse.json({ error: "Not authorized. Requires ADMIN or CONTRIBUTION_APPROVER role." }, { status: 403 });
    }

    const contributionId = parseInt(params.id);
    if (isNaN(contributionId)) {
      return NextResponse.json({ error: "Invalid contribution ID" }, { status: 400 });
    }

    const body = await request.json();
    const { status, allocations, remainingAmount } = body;

    // Validate required fields
    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    // Validate allocations if provided
    if (allocations) {
      if (!Array.isArray(allocations)) {
        return NextResponse.json({ error: 'Allocations must be an array' }, { status: 400 });
      }
      
      for (const allocation of allocations) {
        if (!allocation.month || !allocation.amount) {
          return NextResponse.json({ error: 'Each allocation must have month and amount' }, { status: 400 });
        }
      }
    }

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
          approvedById: user?.id,
          approvedAt: new Date(),
          remainingAmount: remainingAmount ? parseFloat(remainingAmount.toString()) : undefined,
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
          data: allocations.map((alloc: { month: string; amount: number }) => ({
            userId: user.id,
            contributionId: updated.id,
            month: new Date(alloc.month),
            amount: parseFloat(alloc.amount.toString()),
          }))
        });
      }

      return updated;
    });

    return NextResponse.json(updatedContribution);
  } catch (error) {
    console.error('Error updating contribution:', error);
    return NextResponse.json(
      { error: 'Failed to update contribution', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

