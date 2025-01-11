import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';

export async function GET(
    request: Request,
    { params }: { params: { userId: string } }
) {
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
      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if the user has the ADMIN role
    if (user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    // Get the monthly contribution requirement from GlobalSettings
    const monthlyContributionSetting = await prisma.globalSetting.findUnique({
      where: { key: 'monthlyContribution' },
    });

    // Get the user's last paid contribution
    const lastContribution = await prisma.contribution.findFirst({
      where: {
        userId: user.id,
        status: 'Approved',
      },
      orderBy: {
        contributionDate: 'desc',
      },
    });

    // Return the response with the required data
    return NextResponse.json({
      monthlyContribution: monthlyContributionSetting
          ? parseFloat(monthlyContributionSetting.value)
          : 0,
      lastPaidMonth: lastContribution?.contributionDate || new Date(),
      lastContribution,
    });
  } catch (error) {
    // Log the error and return a 500 Internal Server Error response
    console.error('Error fetching member contribution info:', error);
    return NextResponse.json(
        { error: 'Failed to fetch contribution information' },
        { status: 500 }
    );
  }
}