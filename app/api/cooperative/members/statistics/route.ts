import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse(
        JSON.stringify({ error: "You must be logged in to view statistics" }), 
        { 
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Get the user from our database using Clerk userId
    const user = await prisma.user.findFirst({
      where: {
        clerkUserId: userId,
      },
    });

    if (!user) {
      return new NextResponse(
        JSON.stringify({ error: "User profile not found. Please complete your profile setup." }), 
        { 
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Get the user's cooperative membership
    const userCooperative = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: "APPROVED",
      },
      include: {
        cooperative: true,
      },
    });

    if (!userCooperative) {
      return new NextResponse(
        JSON.stringify({ 
          error: "You are not a member of any cooperative or your membership is pending approval." 
        }), 
        { 
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Get current date and first day of current month
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get member statistics
    const [totalMembers, activeMembers, inactiveMembers, newMembersThisMonth, lastMonthTotal] = await Promise.all([
      // Total members
      prisma.cooperativeMember.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: "APPROVED",
        },
      }),
      // Active members (have made a contribution or loan payment in last 3 months)
      prisma.cooperativeMember.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: "APPROVED",
          user: {
            OR: [
              {
                contributions: {
                  some: {
                    contributionDate: {
                      gte: new Date(new Date().setMonth(now.getMonth() - 3)),
                    },
                  },
                },
              },
              {
                loanApplications: {
                  some: {
                    lastPaymentDate: {
                      gte: new Date(new Date().setMonth(now.getMonth() - 3)),
                    },
                  },
                },
              },
            ],
          },
        },
      }),
      // Inactive members (no activity in last 3 months)
      prisma.cooperativeMember.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: "APPROVED",
          user: {
            AND: [
              {
                contributions: {
                  none: {
                    contributionDate: {
                      gte: new Date(new Date().setMonth(now.getMonth() - 3)),
                    },
                  },
                },
              },
              {
                loanApplications: {
                  none: {
                    lastPaymentDate: {
                      gte: new Date(new Date().setMonth(now.getMonth() - 3)),
                    },
                  },
                },
              },
            ],
          },
        },
      }),
      // New members this month
      prisma.cooperativeMember.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: "APPROVED",
          joinedDate: {
            gte: firstDayOfMonth,
          },
        },
      }),
      // Total members last month (for growth calculation)
      prisma.cooperativeMember.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: "APPROVED",
          joinedDate: {
            lt: firstDayOfMonth,
          },
        },
      }),
    ]);

    // Calculate growth percentage
    const growthPercentage = lastMonthTotal > 0 
      ? ((totalMembers - lastMonthTotal) / lastMonthTotal) * 100 
      : 0;

    // Calculate active percentage
    const activePercentage = totalMembers > 0 
      ? (activeMembers / totalMembers) * 100 
      : 0;

    // Calculate inactive percentage
    const inactivePercentage = totalMembers > 0 
      ? (inactiveMembers / totalMembers) * 100 
      : 0;

    const responseData = {
      totalMembers,
      activeMembers,
      inactiveMembers,
      newMembersThisMonth,
      growthPercentage,
      activePercentage,
      inactivePercentage,
      cooperativeName: userCooperative.cooperative.name,
    };

    return new NextResponse(JSON.stringify(responseData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    console.error("Error in GET /api/cooperative/members/statistics:", errorMessage);
    
    return new NextResponse(
      JSON.stringify({ 
        error: "An unexpected error occurred while fetching statistics. Please try again later." 
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
} 