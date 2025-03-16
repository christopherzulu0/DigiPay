import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function DELETE(
  request: Request,
  { params }: { params: { memberId: string } }
) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Get the current user and check their role
    const currentUser = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { 
            cooperativeId: true,
            role: true
          }
        }
      }
    })

    if (!currentUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    if (!currentUser.cooperatives || currentUser.cooperatives.length === 0) {
      return NextResponse.json(
        { error: "No cooperative found" },
        { status: 404 }
      )
    }

    const userCooperative = currentUser.cooperatives[0]

    // Check if user has permission to delete members
    if (!['ADMIN', 'GROUP_ADMIN'].includes(userCooperative.role)) {
      return NextResponse.json(
        { error: "Insufficient permissions to delete members" },
        { status: 403 }
      )
    }

    const memberId = parseInt(params.memberId)
    if (isNaN(memberId)) {
      return NextResponse.json(
        { error: "Invalid member ID" },
        { status: 400 }
      )
    }

    // Check if member exists and belongs to the same cooperative
    const member = await prisma.cooperativeMember.findFirst({
      where: {
        id: memberId,
        cooperativeId: userCooperative.cooperativeId
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    })

    if (!member) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      )
    }

    // Don't allow deleting yourself
    if (member.userId === currentUser.id) {
      return NextResponse.json(
        { error: "Cannot delete yourself from the cooperative" },
        { status: 400 }
      )
    }

    // Delete the member
    await prisma.cooperativeMember.delete({
      where: {
        id: memberId
      }
    })

    // Create activity log
    await prisma.activity.create({
      data: {
        userId: currentUser.id,
        cooperativeId: userCooperative.cooperativeId,
        type: "MEMBER",
        action: "DELETE",
        details: `Deleted member ${member.user.firstName} ${member.user.lastName}`
      }
    })

    return NextResponse.json({ 
      success: true,
      message: "Member deleted successfully" 
    })

  } catch (error) {
    console.error("Error deleting member:", error)
    return NextResponse.json(
      { error: "Failed to delete member" },
      { status: 500 }
    )
  }
} 