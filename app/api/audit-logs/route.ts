import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { startOfDay, endOfDay } from "date-fns"
import { auth } from "@clerk/nextjs/server"

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Find the user in our database using the Clerk user ID
    const user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "10")
    const search = searchParams.get("search") || ""
    const action = searchParams.get("action")
    const status = searchParams.get("status")
    const fromDate = searchParams.get("fromDate")
    const toDate = searchParams.get("toDate")

    // Build filter conditions
    const where: any = {
      userId: user.id,
    }

    if (search) {
      where.OR = [
        { action: { contains: search, mode: "insensitive" } },
        { resource: { contains: search, mode: "insensitive" } },
        { details: { contains: search, mode: "insensitive" } },
      ]
    }

    if (action && action !== "all") {
      where.action = action
    }

    if (status && status !== "all") {
      where.status = status
    }

    if (fromDate || toDate) {
      where.timestamp = {}
      if (fromDate) {
        where.timestamp.gte = startOfDay(new Date(fromDate))
      }
      if (toDate) {
        where.timestamp.lte = endOfDay(new Date(toDate))
      }
    }

    // Get total count for pagination
    const total = await prisma.auditLog.count({ where })

    // Calculate pagination
    const skip = (page - 1) * pageSize
    const totalPages = Math.ceil(total / pageSize)

    // Fetch audit logs with pagination
    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { timestamp: "desc" },
      skip,
      take: pageSize,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          }
        }
      }
    })

    // Format logs for response
    const formattedLogs = logs.map(log => ({
      ...log,
      user: log.user ? `${log.user.firstName} ${log.user.lastName}` : "System"
    }))

    return NextResponse.json({
      logs: formattedLogs,
      total,
      page,
      pageSize,
      totalPages,
    })
  } catch (error) {
    console.error("Error fetching audit logs:", error)
    return NextResponse.json(
      { error: "Failed to fetch audit logs" },
      { status: 500 }
    )
  }
} 