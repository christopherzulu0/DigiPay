import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const { userId: clerkUserId } = await auth();

    if (!clerkUserId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Get user from clerk ID
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Get the cooperative ID for the current user
    const userCooperative = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
      },
      select: {
        cooperativeId: true,
      },
    });

    if (!userCooperative) {
      return new NextResponse("Cooperative not found", { status: 404 });
    }

    // Get all contributions for the cooperative
    const [contributions, pendingCount, approvedCount] = await Promise.all([
      // Get all approved contributions
      prisma.contribution.findMany({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: {
            mode: 'insensitive',
            equals: 'APPROVED'
          }
        },
        select: {
          id: true,
          amount: true,
          userId: true,
          contributionDate: true,
          goalId: true,
        }
      }),
      // Get pending count
      prisma.contribution.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: {
            mode: 'insensitive',
            equals: 'PENDING'
          }
        }
      }),
      // Get approved count
      prisma.contribution.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: {
            mode: 'insensitive',
            equals: 'Approved'
          }
        }
      })
    ]);

    // Calculate total contributions
    const total = contributions.reduce(
      (sum, contrib) => sum + Number(contrib.amount),
      0
    );

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    // Calculate monthly contributions
    const monthlyContributions = contributions.filter((contrib) => {
      const contribDate = new Date(contrib.contributionDate);
      return (
        contribDate.getMonth() === currentMonth &&
        contribDate.getFullYear() === currentYear
      );
    });

    const monthly = monthlyContributions.reduce(
      (sum, contrib) => sum + Number(contrib.amount),
      0
    );

    // Calculate additional contributions (those with goals)
    const additionalContributions = contributions.filter(
      (contrib) => contrib.goalId !== null
    );

    const additional = additionalContributions.reduce(
      (sum, contrib) => sum + Number(contrib.amount),
      0
    );

    const stats = {
      total,
      pending: pendingCount,
      approved: approvedCount,
      monthly,
      additional,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("[CONTRIBUTIONS_STATS]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
} 