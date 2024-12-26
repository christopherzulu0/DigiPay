import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getToken } from 'next-auth/jwt';

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Check if user is admin when trying to access other user's info
    if (token.id !== params.userId) {
      const user = await prisma.user.findUnique({
        where: { id: parseInt(token.id) },
        select: { role: true }
      });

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
        userId: parseInt(params.userId),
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