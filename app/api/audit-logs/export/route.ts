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

    // Fetch all audit logs matching the filters
    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { timestamp: "desc" },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          }
        }
      }
    })

    // Convert logs to CSV format
    const headers = ["Timestamp", "User", "Action", "Resource", "Details", "Status"]
    const rows = logs.map(log => [
      new Date(log.timestamp).toISOString(),
      log.user ? `${log.user.firstName} ${log.user.lastName}` : "System",
      log.action,
      log.resource,
      log.details || "",
      log.status
    ])

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n")

    // Create response with CSV content
    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="audit-logs-${new Date().toISOString().split("T")[0]}.csv"`
      }
    })
  } catch (error) {
    console.error("Error exporting audit logs:", error)
    return NextResponse.json(
      { error: "Failed to export audit logs" },
      { status: 500 }
    )
  }
} 