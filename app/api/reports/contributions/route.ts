import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"
import * as XLSX from 'xlsx'
import { format } from "date-fns"

export async function GET(request: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const fileFormat = searchParams.get('format') || 'xlsx'

    console.log("Received startDate:", startDate) // Debug log
    console.log("Received endDate:", endDate) // Debug log
    console.log("Received fileFormat:", fileFormat) // Debug log

    // Get user's cooperative
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const membership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: "APPROVED"
      },
      select: { cooperativeId: true }
    })

    if (!membership) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    // Get contributions
    const contributions = await prisma.contribution.findMany({
      where: {
        cooperativeId: membership.cooperativeId,
        date: {
          gte: startDate ? new Date(startDate) : undefined,
          lte: endDate ? new Date(endDate) : undefined
        }
      },
      include: {
        member: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    })

    console.log("Contributions fetched:", contributions); // Debug log

    if (!contributions || contributions.length === 0) {
      console.log("No contributions found for cooperative ID:", membership.cooperativeId); // Debug log
      return NextResponse.json({ 
        error: "No contributions found for the selected date range" 
      }, { status: 404 })
    }

    // Transform data
    const data = contributions.map(contribution => ({
      'Date': format(contribution.date, 'yyyy-MM-dd'),
      'Member Name': `${contribution.member.user.firstName} ${contribution.member.user.lastName}`,
      'Email': contribution.member.user.email,
      'Amount': contribution.amount,
    }))

    if (fileFormat === 'csv') {
      const ws = XLSX.utils.json_to_sheet(data)
      const csv = XLSX.utils.sheet_to_csv(ws)
      
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="contributions-report.csv"`
        }
      })
    } else {
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(data)
      XLSX.utils.book_append_sheet(wb, ws, 'Contributions')
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

      return new Response(buf, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="contributions-report.xlsx"`
        }
      })
    }
  } catch (error) {
    console.error("Error generating contributions report:", error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : "Failed to generate report"
    }, { status: 500 })
  }
} 