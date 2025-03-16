import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get URL parameters
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const pageSize = parseInt(url.searchParams.get('pageSize') || '9')
    const tab = url.searchParams.get('tab') || 'all'
    const search = url.searchParams.get('search') || ''

    // Calculate pagination
    const skip = (page - 1) * pageSize

    // Get user's cooperative memberships
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: {
        id: true,
        cooperatives: {
          where: { status: 'APPROVED' },
          select: { cooperativeId: true }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Extract cooperative IDs where the user is a member
    const cooperativeIds = user.cooperatives.map((c: { cooperativeId: number }) => c.cooperativeId) || []
    
    // Build the where clause based on filters
    let where: any = {}

    // Add search filter if provided
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ]
    }

    // Add tab filter
    if (tab === 'cooperative') {
      if (cooperativeIds.length > 0) {
        where.cooperativeId = { in: cooperativeIds }
      } else {
        // If user is not in any cooperative, return empty result
        return NextResponse.json({
          data: [],
          pagination: {
            page,
            pageSize,
            totalPages: 0,
            totalItems: 0
          }
        })
      }
    } else if (tab === 'system') {
      // Since isSystemAnnouncement doesn't exist in the schema,
      // we'll use a different approach for system announcements
      // For example, we could use a specific cooperativeId (like -1) for system announcements
      // or we could check if cooperativeId is null
      where.cooperativeId = -1 // Assuming -1 is used for system announcements
    } else {
      // For 'all' tab, show all announcements the user has access to
      if (cooperativeIds.length > 0) {
        where.OR = [
          { cooperativeId: { in: cooperativeIds } },
          { cooperativeId: -1 } // Include system announcements
        ]
      } else {
        where.cooperativeId = -1 // Only show system announcements if user is not in any cooperative
      }
      
      // If there's already an OR condition from search, combine them
      if (where.OR && search) {
        const searchConditions = where.OR;
        where.AND = [
          { OR: searchConditions },
          { OR: where.OR }
        ];
        delete where.OR;
      }
    }

    // Count total items for pagination
    const totalItems = await prisma.announcement.count({ where })
    const totalPages = Math.ceil(totalItems / pageSize)

    // Fetch announcements with pagination
    const announcements = await prisma.announcement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        cooperative: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    return NextResponse.json({
      data: announcements,
      pagination: {
        page,
        pageSize,
        totalPages,
        totalItems
      }
    })
  } catch (error) {
    console.error('Error fetching announcements:', error)
    console.error('Error details:', error instanceof Error ? error.message : 'Unknown error')
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
    
    return NextResponse.json(
      { error: 'Failed to fetch announcements' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    
    if (!body || !body.title || !body.content || !body.cooperativeId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const { title, content, cooperativeId } = body

    // Fetch the user from your database using the Clerk userId
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        cooperativeId: Number(cooperativeId),
        createdBy: user.id,
      },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    })

    return NextResponse.json(announcement)
  } catch (error) {
    console.error("Error creating announcement:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to create announcement" },
      { status: 500 }
    )
  }
} 