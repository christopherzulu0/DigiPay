import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the user from our database using Clerk userId
    const user = await prisma.user.findFirst({
      where: {
        clerkUserId: clerkUserId,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    // Get the cooperative ID from the URL
    const url = new URL(req.url);
    const cooperativeId = parseInt(url.searchParams.get('cooperativeId') || '');
    if (isNaN(cooperativeId)) {
      return NextResponse.json({ error: "Invalid cooperative ID" }, { status: 400 });
    }

    // Get the cooperative
    const cooperative = await prisma.cooperative.findUnique({
      where: {
        id: cooperativeId,
      },
    });

    if (!cooperative) {
      return NextResponse.json({ error: "Cooperative not found" }, { status: 404 });
    }

    // Get loan statistics
    const [totalLoans, activeLoans, totalAmount, paidLoans] = await Promise.all([
      // Total number of loans
      prisma.loanApplication.count({
        where: {
          cooperativeId: cooperativeId,
        },
      }),
      // Active loans (APPROVED status)
      prisma.loanApplication.count({
        where: {
          cooperativeId: cooperativeId,
          status: "APPROVED",
        },
      }),
      // Total amount of all loans
      prisma.loanApplication.aggregate({
        where: {
          cooperativeId: cooperativeId,
        },
        _sum: {
          amount: true,
        },
      }),
      // Number of paid loans
      prisma.loanApplication.count({
        where: {
          cooperativeId: cooperativeId,
          status: "PAID",
        },
      }),
    ]);

    // Calculate repayment rate
    const repaymentRate = totalLoans > 0 ? (paidLoans / totalLoans) * 100 : 0;

    // Get loan status distribution
    const loanStatusDistribution = await prisma.loanApplication.groupBy({
      by: ['status'],
      where: {
        cooperativeId: cooperativeId,
      },
      _count: {
        _all: true,
      },
    });

    // Format loan status data for the pie chart
    const loanStatusData = loanStatusDistribution.map(item => ({
      name: item.status,
      value: item._count._all,
    }));

    return NextResponse.json({
      totalLoans,
      activeLoans,
      totalAmount: totalAmount._sum.amount || 0,
      repaymentRate: Math.round(repaymentRate),
      loanStatusData,
    });
  } catch (error) {
    console.error("[LOAN_STATISTICS_GET]", error);
    return NextResponse.json({ error: "Failed to fetch loan statistics" }, { status: 500 });
  }
} 