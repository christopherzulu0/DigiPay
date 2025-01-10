import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {auth} from '@clerk/nextjs/server'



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


// GET: Fetch user's contribution goals
export async function GET(request: Request) {
  try {

//Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session.userId
      }
    })

    const goals = await prisma.contributionGoal.findMany({
      where: {
        userId: user?.id,
      },
      include: {
        contributions: {
          where: {
            status: 'Approved'  // Only include approved contributions
          },
          select: {
            amount: true,
            status: true,
            contributionDate: true
          }
        }
      }
    });

    // Calculate progress for each goal
    const goalsWithProgress = goals.map(goal => {
      const totalContributed = goal.contributions.reduce(
        (sum, contribution) => sum + contribution.amount, 
        0
      );

      return {
        id: goal.id,
        category: goal.category,
        targetAmount: goal.targetAmount,
        startDate: goal.startDate,
        endDate: goal.endDate,
        description: goal.description,
        progress: totalContributed,
        remainingAmount: Math.max(0, goal.targetAmount - totalContributed),
        progressPercentage: (totalContributed / goal.targetAmount) * 100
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

    //Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session.userId
      }
    })

    const body = await request.json();
    const { targetAmount, endDate, category, description } = body;

    const goal = await prisma.contributionGoal.create({
      data: {
        userId: user?.id,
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
    //Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session.userId
      }
    })

    const body = await request.json();
    const { id, targetAmount, endDate, category, description } = body;

    if (!id) {
      return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
    }

    const goal = await prisma.contributionGoal.update({
      where: {
        userId: user?.id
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
    //Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session.userId
      }
    })


    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
    }

    await prisma.contributionGoal.delete({
      where: {
        userId: user?.id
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