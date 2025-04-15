import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse(
        JSON.stringify({ error: "You must be logged in to view member growth analytics" }), 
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

    // Get member growth data for the last 6 months
    const now = new Date();
    const sixMonthsAgo = new Date(now.setMonth(now.getMonth() - 6));
    
    const memberGrowthData = await prisma.cooperativeMember.groupBy({
      by: ['joinedDate'],
      where: {
        cooperativeId: userCooperative.cooperativeId,
        status: "APPROVED",
        joinedDate: {
          gte: sixMonthsAgo
        }
      },
      _count: {
        _all: true
      },
      orderBy: {
        joinedDate: 'asc'
      }
    });

    // Transform the data to match the expected format
    const formattedData = memberGrowthData.map(item => ({
      month: new Date(item.joinedDate).toLocaleString('default', { month: 'short' }),
      members: item._count._all
    }));

    return new NextResponse(JSON.stringify(formattedData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    console.error("Error in GET /api/cooperative/analytics/member-growth:", errorMessage);
    
    return new NextResponse(
      JSON.stringify({ 
        error: "An unexpected error occurred while fetching member growth analytics. Please try again later." 
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
} 