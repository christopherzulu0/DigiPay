import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { prisma } from '@/lib/prisma';

// GET: Fetch user's contribution goals
export async function GET(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = typeof token.id === 'string' ? parseInt(token.id) : token.id;
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    // Fetch user's contribution goals with progress
    const goals = await prisma.contributionGoal.findMany({
      where: {
        userId: userId,
        endDate: {
          gte: new Date() // Only active goals
        }
      },
      include: {
        contributions: {
          where: {
            status: 'APPROVED'
          },
          select: {
            amount: true
          }
        }
      }
    });

    // Calculate progress for each goal
    const goalsWithProgress = goals.map(goal => {
      const progress = goal.contributions.reduce((sum, contribution) => sum + contribution.amount, 0);
      const remainingAmount = Math.max(0, goal.targetAmount - progress);
      
      return {
        id: goal.id,
        category: goal.category,
        targetAmount: goal.targetAmount,
        startDate: goal.startDate,
        endDate: goal.endDate,
        description: goal.description,
        progress: progress,
        remainingAmount: remainingAmount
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

// POST: Create new contribution goal
export async function POST(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = typeof token.id === 'string' ? parseInt(token.id) : token.id;
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const body = await request.json();
    const { targetAmount, endDate, category, description } = body;

    const goal = await prisma.contributionGoal.create({
      data: {
        userId,
        targetAmount: parseFloat(targetAmount),
        startDate: new Date(),
        endDate: new Date(endDate),
        category,
        description
      }
    });

    return NextResponse.json(goal);
  } catch (error) {
    console.error('Error creating contribution goal:', error);
    return NextResponse.json(
      { error: 'Failed to create contribution goal' },
      { status: 500 }
    );
  }
}

// PUT: Update a contribution goal
export async function PUT(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in contribution-goals PUT:', token);

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = typeof token.id === 'string' ? parseInt(token.id) : token.id;
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const body = await request.json();
    const { id, targetAmount, endDate, category, description } = body;

    if (!id) {
      return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
    }

    const goal = await prisma.contributionGoal.update({
      where: {
        id: parseInt(id),
        userId: userId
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
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in contribution-goals DELETE:', token);

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = typeof token.id === 'string' ? parseInt(token.id) : token.id;
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
    }

    await prisma.contributionGoal.delete({
      where: {
        id: parseInt(id),
        userId: userId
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