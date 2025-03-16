import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"
import { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user and check cooperative membership
    const user = await prisma.user.findFirst({
      where: { clerkUserId: userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true }
        }
      }
    })

    if (!user?.cooperatives?.[0]?.cooperativeId) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const cooperativeId = user.cooperatives[0].cooperativeId

    // Get disbursements for the cooperative
    const disbursements = await prisma.loanDisbursement.findMany({
      where: {
        loanApplication: {
          user: {
            cooperatives: {
              some: {
                cooperativeId,
                status: "APPROVED"
              }
            }
          }
        }
      },
      include: {
        loanApplication: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: {
        disbursementDate: 'desc'
      }
    })

    return NextResponse.json(disbursements)
  } catch (error) {
    console.error("[LOAN_DISBURSEMENTS_GET]", error)
    return NextResponse.json({ error: "Failed to fetch disbursements" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { loanApplicationId, recipientNumber, amount } = body

    if (!loanApplicationId || !recipientNumber || !amount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Get user and check cooperative membership
    const user = await prisma.user.findFirst({
      where: { clerkUserId: userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { 
            cooperativeId: true,
            cooperative: {
              select: {
                balance: true
              }
            }
          }
        }
      }
    })

    if (!user?.cooperatives?.[0]) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const cooperative = user.cooperatives[0]

    // Check if cooperative has sufficient funds
    if (cooperative.cooperative.balance < amount) {
      return NextResponse.json({ error: "Insufficient funds in cooperative account" }, { status: 400 })
    }

    // Create disbursement in a transaction
    const disbursement = await prisma.$transaction(async (prisma) => {
      // Create the disbursement record
      const disbursement = await prisma.loanDisbursement.create({
        data: {
          disbursementId: `DISB-${Date.now()}`,
          amount,
          status: "PENDING",
          recipientNumber,
          disbursementDate: new Date(),
          loanApplicationId
        },
        include: {
          loanApplication: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true
                }
              }
            }
          }
        }
      })

      // Update cooperative balance
      await prisma.cooperative.update({
        where: { id: cooperative.cooperativeId },
        data: { balance: { decrement: amount } }
      })

      // Update loan application status
      await prisma.loanApplication.update({
        where: { id: loanApplicationId },
        data: { status: "DISBURSED" }
      })

      return disbursement
    })

    return NextResponse.json({
      message: "Disbursement initiated successfully",
      disbursement
    })
  } catch (error) {
    console.error("[LOAN_DISBURSEMENT_POST]", error)
    return NextResponse.json({ error: "Failed to process disbursement" }, { status: 500 })
  }
} 