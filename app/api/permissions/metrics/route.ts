import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"
import { startOfMonth, endOfMonth, subMonths } from "date-fns"

export async function GET() {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const now = new Date()
    const currentMonthStart = startOfMonth(now)
    const currentMonthEnd = endOfMonth(now)
    const lastMonthStart = startOfMonth(subMonths(now, 1))
    const lastMonthEnd = endOfMonth(subMonths(now, 1))

    // Fetch metrics
    const [
      totalRoles,
      activeUsers,
      permissionChanges,
      accessRequests,
      lastMonthRoles,
      lastMonthUsers,
      lastMonthChanges,
      lastMonthRequests
    ] = await Promise.all([
      // Current month metrics
      prisma.role.count(),
      prisma.user.count({
        where: {
          status: "APPROVED"
        }
      }),
      prisma.auditLog.count({
        where: {
          resource: "Permission",
          createdAt: {
            gte: currentMonthStart,
            lte: currentMonthEnd
          }
        }
      }),
      prisma.auditLog.count({
        where: {
          action: "REQUEST_ACCESS",
          createdAt: {
            gte: currentMonthStart,
            lte: currentMonthEnd
          }
        }
      }),
      // Last month metrics for comparison
      prisma.role.count({
        where: {
          createdAt: {
            lte: lastMonthEnd
          }
        }
      }),
      prisma.user.count({
        where: {
          status: "APPROVED",
          joinedDate: {
            lte: lastMonthEnd
          }
        }
      }),
      prisma.auditLog.count({
        where: {
          resource: "Permission",
          createdAt: {
            gte: lastMonthStart,
            lte: lastMonthEnd
          }
        }
      }),
      prisma.auditLog.count({
        where: {
          action: "REQUEST_ACCESS",
          createdAt: {
            gte: lastMonthStart,
            lte: lastMonthEnd
          }
        }
      })
    ])

    // Calculate changes
    const roleChange = totalRoles - lastMonthRoles
    const userChange = activeUsers - lastMonthUsers
    const changeChange = permissionChanges - lastMonthChanges
    const requestChange = accessRequests - lastMonthRequests

    return NextResponse.json({
      totalRoles,
      activeUsers,
      permissionChanges,
      accessRequests,
      roleChange,
      userChange,
      changeChange,
      requestChange
    })
  } catch (error) {
    console.error('Error fetching permissions metrics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch permissions metrics' },
      { status: 500 }
    )
  }
} 