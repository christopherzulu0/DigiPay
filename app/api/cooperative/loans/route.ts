import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse(
        JSON.stringify({ error: "You must be logged in to view loans" }), 
        { status: 401 }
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
        { status: 404 }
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
        { status: 404 }
      );
    }

    // Fetch loans for the cooperative
    const loans = await prisma.loanApplication.findMany({
      where: {
        cooperativeId: userCooperative.cooperativeId,
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            memberId: true,
          },
        },
        loan: {
          select: {
            percentage: true,
            duration: true,
          },
        },
      },
      orderBy: {
        applicationDate: 'desc',
      },
    });

    // Transform the data to match the table structure
    const formattedLoans = loans.map((loan) => ({
      id: loan.id.toString(),
      member: `${loan.user.firstName} ${loan.user.lastName}`,
      memberId: loan.user.memberId,
      amount: loan.amount,
      interestRate: loan.loan.percentage,
      status: loan.status,
      startDate: loan.applicationDate.toISOString().split('T')[0],
      endDate: loan.applicationDate && loan.loan.duration 
        ? new Date(new Date(loan.applicationDate).setMonth(loan.applicationDate.getMonth() + loan.loan.duration)).toISOString().split('T')[0]
        : null,
      amountPaid: loan.amountPaid,
      remainingBalance: loan.remainingBalance,
    }));

    return NextResponse.json(formattedLoans);
  } catch (error) {
    console.error("Error in GET /api/cooperative/loans:", error);
    return new NextResponse(
      JSON.stringify({ 
        error: "An unexpected error occurred while fetching loans. Please try again later." 
      }), 
      { status: 500 }
    );
  }
} 