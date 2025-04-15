import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user from our database using Clerk userId
    const user = await prisma.user.findFirst({
      where: {
        clerkUserId: userId,
      },
    })

    if (!user) {
      return NextResponse.json(
        JSON.stringify({ error: "User profile not found. Please complete your profile setup." }), 
        { status: 404 }
      )
    }

    // Get the user's cooperative membership
    const userCooperative = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: "APPROVED",
      },
      include: {
        cooperative: {
          select: {
            id: true,
            name: true,
            loanInterestRate: true,
            minContribution: true,
            monthlyContribution: true,
          }
        }
      },
    })

    if (!userCooperative) {
      return NextResponse.json(
        JSON.stringify({ 
          error: "You are not a member of any cooperative or your membership is pending approval." 
        }), 
        { status: 404 }
      )
    }

    return NextResponse.json({
      cooperativeId: userCooperative.cooperative.id,
      cooperativeName: userCooperative.cooperative.name,
      loanInterestRate: userCooperative.cooperative.loanInterestRate,
      minContribution: userCooperative.cooperative.minContribution,
      monthlyContribution: userCooperative.cooperative.monthlyContribution,
    })
  } catch (error) {
    console.error("Error in GET /api/cooperative/loan-settings:", error)
    return NextResponse.json(
      JSON.stringify({ 
        error: "An unexpected error occurred while fetching loan settings. Please try again later." 
      }), 
      { status: 500 }
    )
  }
} 