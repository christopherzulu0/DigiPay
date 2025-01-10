import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {auth} from '@clerk/nextjs/server'

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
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

      if (user?.role !== 'ADMIN') {
        return NextResponse.json({ error: "Not authorized" }, { status: 403 });
      }
    }

    // Get the monthly contribution requirement from GlobalSettings
    const monthlyContributionSetting = await prisma.globalSetting.findUnique({
      where: { key: 'monthlyContribution' }
    });

    // Get the user's last paid contribution
    const lastContribution = await prisma.contribution.findFirst({
      where: {
        userId: user?.clerkUserId,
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