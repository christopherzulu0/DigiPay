import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Get the monthly contribution requirement from GlobalSettings
    const monthlyContributionSetting = await prisma.globalSetting.findUnique({
      where: { key: 'monthlyContribution' }
    });

    // Get the user's last paid contribution
    const lastContribution = await prisma.contribution.findFirst({
      where: {
        userId: parseInt(session.user.id),
        status: 'Approved'
      },
      orderBy: {
        contributionDate: 'desc'
      }
    });

    return NextResponse.json({
      monthlyContribution: monthlyContributionSetting ? 
        parseFloat(monthlyContributionSetting.value) : 0,
      lastPaidMonth: lastContribution?.contributionDate || new Date(),
      lastContribution
    });
  } catch (error) {
    console.error('Error fetching member contribution info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contribution information' },
      { status: 500 }
    );
  }
} 