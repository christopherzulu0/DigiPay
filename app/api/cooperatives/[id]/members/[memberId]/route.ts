import { NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function DELETE(
  request: Request,
  { params }: { params: { id: string; memberId: string } }
) {
  try {
    const user = await currentUser()
    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const cooperativeId = parseInt(params.id)
    const memberId = parseInt(params.memberId)

    if (isNaN(cooperativeId) || isNaN(memberId)) {
      return new NextResponse("Invalid ID", { status: 400 })
    }

    // Check if the member exists
    const member = await prisma.cooperativeMember.findUnique({
      where: {
        id: memberId,
      },
    })

    if (!member) {
      return new NextResponse("Member not found", { status: 404 })
    }

    // Check if the member belongs to the cooperative
    if (member.cooperativeId !== cooperativeId) {
      return new NextResponse("Member does not belong to this cooperative", { status: 400 })
    }

    // Delete the member
    await prisma.cooperativeMember.delete({
      where: {
        id: memberId,
      },
    })

    return new NextResponse(null, { status: 204 })
  } catch (error) {
    console.error("[COOPERATIVE_MEMBER_DELETE]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
} 