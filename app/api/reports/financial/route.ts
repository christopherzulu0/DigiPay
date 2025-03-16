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

    // Get financial data
    const financialData = await prisma.financial.findMany({
      where: {
        cooperativeId: membership.cooperativeId,
        date: {
          gte: startDate ? new Date(startDate) : undefined,
          lte: endDate ? new Date(endDate) : undefined
        }
      }
    })

    if (!financialData || financialData.length === 0) {
      return NextResponse.json({ 
        error: "No financial data found for the selected date range" 
      }, { status: 404 })
    }

    // Transform data
    const data = financialData.map(record => ({
      'Date': format(record.date, 'yyyy-MM-dd'),
      'Income': record.income,
      'Expenses': record.expenses,
      'Net Profit': record.netProfit,
    }))

    if (fileFormat === 'csv') {
      const ws = XLSX.utils.json_to_sheet(data)
      const csv = XLSX.utils.sheet_to_csv(ws)
      
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="financial-report.csv"`
        }
      })
    } else {
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(data)
      XLSX.utils.book_append_sheet(wb, ws, 'Financial Data')
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

      return new Response(buf, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="financial-report.xlsx"`
        }
      })
    }
  } catch (error) {
    console.error("Error generating financial report:", error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : "Failed to generate report"
    }, { status: 500 })
  }
} 