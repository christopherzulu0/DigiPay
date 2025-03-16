import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const session = await auth()

    if (!session || session.userId === null) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the search term from the URL
    const url = new URL(req.url)
    const term = url.searchParams.get('term')

    if (!term) {
      return NextResponse.json({ error: "Search term is required" }, { status: 400 })
    }

    // Get the current user
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId
      },
      select: {
        id: true
      }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Check if the user has any pending join requests
    const pendingRequest = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: "PENDING"
      },
      select: {
        cooperativeId: true
      }
    })

    // Search for cooperatives that match the search term
    const cooperatives = await prisma.cooperative.findMany({
      where: {
        AND: [
          {
            allowNewMembers: true
          },
          {
            OR: [
              {
                name: {
                  contains: term,
                  mode: 'insensitive'
                }
              },
              {
                description: {
                  contains: term,
                  mode: 'insensitive'
                }
              }
            ]
          }
        ]
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    })

    return NextResponse.json({
      groups: cooperatives,
      pendingRequest: pendingRequest
    })
  } catch (error) {
    console.error("Error searching cooperatives:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to search cooperatives" },
      { status: 500 }
    )
  }
} 