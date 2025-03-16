import { NextResponse } from "next/server"
import { auth, currentUser } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"
import { MemberStatus } from "@prisma/client"
import { Knock } from "@knocklabs/node"

// Update the action type to include 'delete'
type Action = "approve" | "reject" | "ban" | "unban" | "delete"

export async function POST(
  req: Request,
  { params }: { params: { memberId: string; action: Action } }
) {
  try {
    const memberId = params.memberId
    const action = params.action

    console.log('Action requested:', action) // Debug log

    if (!['approve', 'reject', 'ban', 'unban', 'delete'].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    const { userId: clerkUserId } = await auth()
    const clerkUser = await currentUser()
    
    if (!clerkUserId || !clerkUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the admin user and their cooperative membership
    const adminUser = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { 
        id: true,
        firstName: true,
        lastName: true,
        email: true
      }
    })

    if (!adminUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get admin's cooperative membership
    const adminMembership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: adminUser.id,
        status: MemberStatus.APPROVED
      },
      select: { cooperativeId: true }
    })

    if (!adminMembership) {
      return NextResponse.json({ error: "Not authorized to perform this action" }, { status: 403 })
    }

    const memberIdNum = parseInt(memberId)
    if (isNaN(memberIdNum)) {
      return NextResponse.json({ error: "Invalid member ID" }, { status: 400 })
    }

    // Get current member status and user details
    const currentMember = await prisma.cooperativeMember.findUnique({
      where: { id: memberIdNum },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        cooperative: {
          select: {
            name: true
          }
        }
      }
    })

    if (!currentMember) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 })
    }

    console.log('Current member status:', currentMember.status)

    // Verify admin is in the same cooperative
    if (adminMembership.cooperativeId !== currentMember.cooperativeId) {
      return NextResponse.json({ error: "Not authorized for this cooperative" }, { status: 403 })
    }

    // Determine new status
    let newStatus: MemberStatus
    if (action === 'delete') {
      try {
        // Delete the member
        await prisma.cooperativeMember.delete({
          where: { id: memberIdNum }
        })

        // Send notification for deletion
        const knockApiKey = process.env.KNOCK_SECRET_API_KEY;
        if (knockApiKey) {
          const knock = new Knock(knockApiKey);
          await knock.workflows.trigger('membership-update', {
            data: {
              action: 'deleted',
              cooperativeName: currentMember.cooperative.name,
              adminName: `${adminUser.firstName} ${adminUser.lastName}`,
              updateDate: new Date().toISOString().split('T')[0]
            },
            recipients: [
              {
                id: currentMember.user.id.toString(),
                name: `${currentMember.user.firstName} ${currentMember.user.lastName}`.trim(),
                email: currentMember.user.email
              }
            ].filter(recipient => recipient.email)
          });
        }

        return NextResponse.json({ message: "Member deleted successfully" })
      } catch (error) {
        console.error("Error deleting member:", error)
        return NextResponse.json(
          { error: "Failed to delete member. They may have associated records." },
          { status: 500 }
        )
      }
    }

    switch (action) {
      case 'approve':
        newStatus = MemberStatus.APPROVED
        break
      case 'reject':
        newStatus = MemberStatus.REJECTED
        break
      case 'ban':
        newStatus = MemberStatus.BANNED
        break
      case 'unban':
        newStatus = MemberStatus.APPROVED
        break
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    console.log('Setting new status to:', newStatus) // Debug log

    // Update member
    try {
      const updatedMember = await prisma.$transaction(async (prisma) => {
        const updated = await prisma.cooperativeMember.update({
          where: { id: memberIdNum },
          data: {
            status: newStatus,
            isBanned: action === 'ban',
            ...(action === 'ban' ? {
              bannedAt: new Date(),
              bannedBy: adminUser.id
            } : action === 'unban' ? {
              bannedAt: null,
              bannedBy: null
            } : {})
          },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true
              }
            },
            cooperative: {
              select: {
                name: true
              }
            }
          }
        })

        // Send notification about status change
        const knockApiKey = process.env.KNOCK_SECRET_API_KEY;
        if (knockApiKey) {
          const knock = new Knock(knockApiKey);
          await knock.workflows.trigger('join-req-status', {
            data: {
              action: action,
              status: newStatus,
              cooperativeName: updated.cooperative.name,
              adminName: `${adminUser.firstName} ${adminUser.lastName}`,
              updateDate: new Date().toISOString().split('T')[0]
            },
            recipients: [
              // Admin who performed the action
              {
                id: adminUser.id.toString(),
                name: `${adminUser.firstName} ${adminUser.lastName}`.trim(),
                email: adminUser.email
              },
              // Target user whose status was changed
              {
                id: `member_join_${updated.user.id.toString()}`,
                name: `${updated.user.firstName} ${updated.user.lastName}`.trim(),
                email: updated.user.email
              }
            ].filter(recipient => recipient.email)
          });
        }

        console.log('Updated in transaction:', updated.status) // Debug log
        return updated
      })

      console.log('Final member status:', updatedMember.status)
      return NextResponse.json(updatedMember)
    } catch (error) {
      console.error("Error updating member:", error)
      return NextResponse.json(
        { error: "Failed to update member status" },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("Error updating member status:", {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
      params
    })
    return NextResponse.json(
      { error: "Failed to update member" },
      { status: 500 }
    )
  }
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true'
    },
  })
} 