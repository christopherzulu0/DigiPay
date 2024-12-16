import { NextResponse } from 'next/server'
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const loans = await prisma.loan.findMany({
      select: {
        id: true,
        name: true,
        amount: true,
        duration: true,
        percentage: true,
        description: true,
        category: {
          select: {
            name: true
          }
        }
      }
    })

    return NextResponse.json(loans)
  } catch (error) {
    console.error('Error fetching loan types:', error)
    return NextResponse.json(
      { error: 'Failed to fetch loan types' },
      { status: 500 }
    )
  }
} 