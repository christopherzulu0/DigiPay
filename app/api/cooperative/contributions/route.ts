import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the cooperativeId from the URL parameter
    const url = new URL(req.url)
    const cooperativeId = url.searchParams.get('cooperativeId')

    let cooperativeIdToUse: string | number | null = cooperativeId

    // If no cooperativeId is provided in the URL, use the user's cooperative
    if (!cooperativeIdToUse) {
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

      cooperativeIdToUse = membership.cooperativeId
    }

    // Validate cooperativeId
    if (!cooperativeIdToUse) {
      return NextResponse.json({ error: "Invalid cooperative ID" }, { status: 400 })
    }

    // Check if the cooperative exists
    const cooperative = await prisma.cooperative.findUnique({
      where: { id: Number(cooperativeIdToUse) }
    })

    if (!cooperative) {
      return NextResponse.json({ error: `Cooperative with ID ${cooperativeIdToUse} not found` }, { status: 404 })
    }

    console.log("Using cooperativeId:", cooperativeIdToUse, "for cooperative:", cooperative.name)

    // First, let's log what contributions exist for this cooperative without status filter
    const allContributions = await prisma.contribution.findMany({
      where: {
        cooperativeId: Number(cooperativeIdToUse)
      },
      select: {
        id: true,
        status: true
      }
    });

    console.log("All contributions for cooperative:", allContributions);
    console.log("Status values found:", [...new Set(allContributions.map(c => c.status))]);

    // Get only approved contributions in the cooperative
    const contributions = await prisma.contribution.findMany({
      where: {
        cooperativeId: Number(cooperativeIdToUse),
        status: "Approved"  // Filter for Approved status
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
        },
        cooperative: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        contributionDate: 'desc'
      }
    })

    console.log("Fetched Contributions:", contributions); // Log the contributions

    // If no contributions are found, return an empty array with cooperative info
    if (contributions.length === 0) {
      console.log("No contributions found for cooperative:", cooperative.name);
      return NextResponse.json([{
        id: "no-contributions",
        amount: 0,
        contributionDate: new Date().toISOString(),
        status: "Approved",
        cooperative: {
          name: cooperative.name
        },
        user: {
          firstName: "",
          lastName: "",
          email: ""
        },
        _isEmpty: true // Special flag to indicate this is a placeholder
      }])
    }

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
