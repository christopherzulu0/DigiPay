import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function POST(
  request: Request,
  { params }: { params: { loanId: string; action: string } }
) {
  try {
    const { loanId, action } = params

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the admin user and their cooperative membership
    const adminUser = await prisma.user.findUnique({
      where: { clerkUserId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true, role: true }
        }
      }
    })

    if (!adminUser?.cooperatives?.[0]) {
      return NextResponse.json({ error: "Not a cooperative member" }, { status: 403 })
    }

    const membership = adminUser.cooperatives[0]
    
    // Check if user has loan admin privileges
    if (!['LOAN_ADMIN', 'ADMIN'].includes(membership.role)) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    }

    // Get loan application
    const loanApplication = await prisma.loanApplication.findUnique({
      where: { id: parseInt(loanId) },
      select: { 
        cooperativeId: true,
        userId: true,
        status: true
      }
    })

    if (!loanApplication) {
      return NextResponse.json({ error: "Loan application not found" }, { status: 404 })
    }

    // Verify admin is in the same cooperative
    if (membership.cooperativeId !== loanApplication.cooperativeId) {
      return NextResponse.json({ error: "Not authorized for this cooperative" }, { status: 403 })
    }

    // Check if admin is trying to approve/reject their own loan
    if (loanApplication.userId === adminUser.id) {
      return NextResponse.json(
        { error: "Cannot approve/reject your own loan application" },
        { status: 403 }
      )
    }

    // Update loan application
    const updatedLoan = await prisma.loanApplication.update({
      where: { id: parseInt(loanId) },
      data: {
        status: action === 'approve' ? 'APPROVED' : 'REJECTED',
        approvedById: action === 'approve' ? adminUser.id : null,
        approvedAt: action === 'approve' ? new Date() : null
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        approvedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    })

    return NextResponse.json(updatedLoan)
  } catch (error) {
    console.error("[LOAN_ACTION]", error)
    return NextResponse.json(
      { error: "Failed to process loan action" },
      { status: 500 }
    )
  }
} 