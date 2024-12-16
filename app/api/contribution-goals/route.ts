import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";

// GET: Fetch user's contribution goals
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const goals = await prisma.contributionGoal.findMany({
      where: {
        userId: parseInt(session.user.id)
      },
      include: {
        contributions: {
          where: {
            status: 'APPROVED'
          },
          select: {
            amount: true,
            status: true,
            contributionDate: true,
            goalId: true
          }
        }
      },
      orderBy: {
        endDate: 'asc'
      }
    });

    // Calculate progress for each goal
    const goalsWithProgress = goals.map(goal => {
      const totalContributed = goal.contributions.reduce((sum, contribution) => sum + contribution.amount, 0);
      return {
        ...goal,
        progress: totalContributed,
        remainingAmount: Math.max(0, goal.targetAmount - totalContributed)
      };
    });

    return NextResponse.json(goalsWithProgress);
  } catch (error) {
    console.error('Error fetching contribution goals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contribution goals' },
      { status: 500 }
    );
  }
}

// POST: Create a new contribution goal
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    console.log('Received body:', body); // Debug log

    const { targetAmount, endDate, category, description } = body;

    // Validate required fields
    if (!targetAmount || !endDate || !category) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Parse targetAmount to float if it's a string
    const parsedAmount = typeof targetAmount === 'string' ? parseFloat(targetAmount) : targetAmount;

    // Validate amount
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json(
        { error: 'Invalid target amount' },
        { status: 400 }
      );
    }

    const goal = await prisma.contributionGoal.create({
      data: {
        userId: parseInt(session.user.id),
        targetAmount: parsedAmount,
        endDate: new Date(endDate),
        category,
        description: description || null // Handle optional description
      }
    });

    console.log('Created goal:', goal); // Debug log

    return NextResponse.json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error('Error creating contribution goal:', error);
    // Log detailed error information
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    return NextResponse.json(
      { error: 'Failed to create contribution goal' },
      { status: 500 }
    );
  }
}

// PUT: Update a contribution goal
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { id, targetAmount, endDate, category, description } = body;

    if (!id) {
      return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
    }

    const goal = await prisma.contributionGoal.update({
      where: {
        id: parseInt(id),
        userId: parseInt(session.user.id) // Ensure user owns this goal
      },
      data: {
        targetAmount: typeof targetAmount === 'string' ? parseFloat(targetAmount) : targetAmount,
        endDate: new Date(endDate),
        category,
        description: description || null
      }
    });

    return NextResponse.json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error('Error updating contribution goal:', error);
    return NextResponse.json(
      { error: 'Failed to update contribution goal' },
      { status: 500 }
    );
  }
}

// DELETE: Delete a contribution goal
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
    }

    await prisma.contributionGoal.delete({
      where: {
        id: parseInt(id),
        userId: parseInt(session.user.id) // Ensure user owns this goal
      }
    });

    return NextResponse.json({
      success: true,
      message: "Goal deleted successfully"
    });
  } catch (error) {
    console.error('Error deleting contribution goal:', error);
    return NextResponse.json(
      { error: 'Failed to delete contribution goal' },
      { status: 500 }
    );
  }
} 