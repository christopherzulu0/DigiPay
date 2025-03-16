import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the search query from URL
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query) {
      return NextResponse.json([])
    }

    // Get current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    })

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Search for all users except current user
    const users = await prisma.user.findMany({
      where: {
        AND: [
          {
            OR: [
              { firstName: { contains: query, mode: 'insensitive' } },
              { lastName: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } },
            ]
          },
          {
            NOT: {
              clerkUserId: userId // Exclude current user by clerkUserId
            }
          }
        ]
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
      orderBy: {
        firstName: 'asc'
      },
      take: 10 // Limit results
    })

    console.log('Search query:', query)
    console.log('Current user:', userId)
    console.log('Found users:', users)
    return NextResponse.json(users)
  } catch (error) {
    console.error('Error in user search:', error)
    return NextResponse.json(
      { error: "Failed to search users" },
      { status: 500 }
    )
  }
} 