import { NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await currentUser()

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const cooperative = await prisma.cooperative.update({
      where: {
        id: parseInt(params.id),
      },
      data: {
        isActive: false,
        allowNewMembers: false,
      },
    })

    return NextResponse.json(cooperative)
  } catch (error) {
    console.error("[COOPERATIVE_ARCHIVE]", error)
    return new NextResponse("Internal error", { status: 500 })
  }
} 