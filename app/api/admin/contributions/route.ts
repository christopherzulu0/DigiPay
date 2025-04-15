import { NextResponse } from 'next/server'
import { prisma } from "@/lib/prisma"
import {auth} from "@clerk/nextjs/server";

// GET: Fetch all contributions (admin only)
export async function GET(request: Request) {
  try {
    // Get the session using Clerk's auth function
    const session = await auth();

    // Check if the user is authenticated
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the user from the database using the clerkUserId
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
        nrcFrontImage: true,

      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }


    // if (!['ADMIN', 'CONTRIBUTION_ADMIN'].includes(user?.role)) {
    //   return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    // }

    // Fetch all contributions with user details
    const contributions = await prisma.contribution.findMany({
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
        accountTransaction: true,
        approvedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        goal: {
          select: {
            id: true,
            category: true,
            targetAmount: true,
            endDate: true
          }
        }
      },
      orderBy: {
        contributionDate: 'desc'
      }
    });

    return NextResponse.json(contributions);
  } catch (error) {
    console.error('Error fetching contributions:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      { error: 'Failed to fetch contributions' },
      { status: 500 }
    );
  }
}

// PUT: Update contribution status (admin only)
export async function PUT(request: Request) {
  try {
    // Get the session using Clerk's auth function
    const session = await auth();

    // Check if the user is authenticated
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the user from the database using the clerkUserId
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
        nrcFrontImage: true,

      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user?.role !== 'ADMIN') {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    let body;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    if (!body || !body.id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { id, status, notes, tags, nextPaymentDate, nextPaymentAmount } = body;
    const contributionId = parseInt(id);

    if (isNaN(contributionId)) {
      return NextResponse.json({ error: "Invalid contribution ID" }, { status: 400 });
    }

    // Prepare update data
    const updateData: any = {};

    // Add status-related fields if status is provided
    if (status) {
      updateData.status = status;
      if (status === 'Approved') {
        updateData.approvedById = user?.id;
        updateData.approvedAt = new Date();
      }
    }

    // Add notes if provided
    if (notes) {
      updateData.notes = notes;
    }

    // Add tags if provided
    if (tags) {
      updateData.tags = tags;
    }

    // Add next payment fields if provided
    if (nextPaymentDate) {
      updateData.nextPaymentDate = new Date(nextPaymentDate);
    }

    if (nextPaymentAmount) {
      updateData.nextPaymentAmount = parseFloat(nextPaymentAmount);
    }

    // Update contribution
    const contribution = await prisma.contribution.update({
      where: { id: contributionId },
      data: updateData,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            memberId: true
          }
        },
        accountTransaction: true,
        approvedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });

    return NextResponse.json(contribution);
  } catch (error) {
    console.error('Error updating contribution:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Failed to update contribution' }, { status: 500 });
  }
}

