import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get user's cooperative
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

    // Get all contributions in the cooperative
    const contributions = await prisma.contribution.findMany({
      where: {
        cooperativeId: membership.cooperativeId
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        approvedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: {
        contributionDate: 'desc'
      }
    })

    console.log("Fetched Contributions:", contributions); // Log the contributions

    // Convert contributionDate to a Date object if necessary
    const formattedContributions = contributions.map(contribution => ({
      ...contribution,
      contributionDate: contribution.contributionDate ? contribution.contributionDate.toISOString() : "Date Not Available" // Handle undefined case
    }));

    return NextResponse.json(formattedContributions)
  } catch (error) {
    console.error("Error fetching contributions:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to fetch contributions" },
      { status: 500 }
    )
  }
} 