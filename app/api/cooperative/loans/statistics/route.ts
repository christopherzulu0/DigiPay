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

    // Get loan statistics for the user's cooperative
    const [activeLoans, rejectedLoans, overdueLoans, totalInterest] = await Promise.all([
      // Active loans count
      prisma.loanApplication.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: "APPROVED",
          remainingBalance: {
            gt: 0
          }
        },
      }),
      // Rejected loans count
      prisma.loanApplication.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: "REJECTED",
        },
      }),
      // Overdue loans count (approved loans past their expected end date with remaining balance)
      prisma.loanApplication.count({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: "APPROVED",
          applicationDate: {
            lt: new Date(new Date().setMonth(new Date().getMonth() - 12)) // Loans older than 12 months
          },
          remainingBalance: {
            gt: 0,
          },
        },
      }),
      // Calculate total interest earned
      prisma.loanApplication.aggregate({
        where: {
          cooperativeId: userCooperative.cooperativeId,
          status: "APPROVED",
        },
        _sum: {
          amountPaid: true,
          amount: true,
        },
      }),
    ]);

    // Calculate total interest (amount paid - principal)
    const interestEarned = totalInterest._sum.amountPaid && totalInterest._sum.amount
      ? totalInterest._sum.amountPaid - totalInterest._sum.amount
      : 0;

    const responseData = {
      activeLoans,
      rejectedLoans,
      overdueLoans,
      interestEarned,
      cooperativeName: userCooperative.cooperative.name,
    };

    return new NextResponse(JSON.stringify(responseData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    console.error("Error in GET /api/cooperative/loans/statistics:", errorMessage);
    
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