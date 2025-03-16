import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function PUT(
  request: Request,
  { params }: { params: { memberId: string } }
) {
  try {
    // Get the session and check auth
    const session = await auth()
    if (!session || !session.userId) {
      return new NextResponse(JSON.stringify({ error: "Unauthorized" }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Parse request body
    const body = await request.json().catch(() => null)
    if (!body || !body.role) {
      return new NextResponse(JSON.stringify({ error: "Role is required" }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const { role } = body

    // Validate role
    const validRoles = ["GROUP_MEMBER", "GROUP_ADMIN","KYC_ADMIN", "CONTRIBUTION_ADMIN", "LOAN_ADMIN"]
    if (!validRoles.includes(role)) {
      return new NextResponse(JSON.stringify({ error: "Invalid role" }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // First get the user by their Clerk ID
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId
      }
    })

    if (!user) {
      return new NextResponse(JSON.stringify({ error: "User not found - Invalid authentication" }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Get the current user's member record
    const currentUserMember = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id
      }
    })

    if (!currentUserMember || 
        !["GROUP_ADMIN", "SUPER_ADMIN"].includes(currentUserMember.role)) {
      return new NextResponse(JSON.stringify({ error: "Forbidden - Insufficient permissions" }), { 
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Get the member we're updating to get their user ID
    const memberToUpdate = await prisma.cooperativeMember.findUnique({
      where: {
        id: parseInt(params.memberId)
      },
      include: {
        user: true
      }
    })

    if (!memberToUpdate) {
      return new NextResponse(JSON.stringify({ error: "Member not found" }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Start a transaction to update both user and member
    const [updatedMember, updatedUser] = await prisma.$transaction([
      // Update member role
      prisma.cooperativeMember.update({
        where: {
          id: parseInt(params.memberId)
        },
        data: {
          role,
        },
        include: {
          user: true,
        },
      }),
      // Update user role
      prisma.user.update({
        where: {
          id: memberToUpdate.userId
        },
        data: {
          role: role
        }
      })
    ])

    return NextResponse.json({
      member: updatedMember,
      user: updatedUser
    })
  } catch (error) {
    console.error("[MEMBER_ROLE_UPDATE]", error instanceof Error ? error.message : "Unknown error")
    return new NextResponse(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Internal server error" 
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
} 