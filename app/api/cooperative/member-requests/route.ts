import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET() {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user and their cooperative membership
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true, role: true },
        },
      },
    })

    if (!user?.cooperatives?.[0]) {
      return NextResponse.json({ error: "Not a cooperative member" }, { status: 403 })
    }

    const membership = user.cooperatives[0]

    // Fetch all members of the cooperative with their user details and KYC information
    const members = await prisma.cooperativeMember.findMany({
      where: {
        cooperativeId: membership.cooperativeId,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            memberId: true,
            kyc: {
              select: {
                status: true,
                verifiedDate: true,
                idType: true,
                employmentStatus: true,
                annualIncome: true,
              },
            },
          },
        },
      },
      orderBy: {
        joinedDate: "desc",
      },
    })

    // Transform the data to include KYC progress calculation
    const membersWithKYCProgress = members.map((member) => {
      const kyc = member.user.kyc
      let kycProgress = 0

      if (kyc) {
        // Calculate KYC progress based on filled fields
        const requiredFields = ["idType", "employmentStatus", "annualIncome"]
        const filledFields = requiredFields.filter((field) => kyc[field as keyof typeof kyc] !== null)
        kycProgress = (filledFields.length / requiredFields.length) * 100
      }

      return {
        ...member,
        kycProgress,
        kycStatus: member.user.kyc?.status || "PENDING",
      }
    })

    return NextResponse.json(membersWithKYCProgress)
  } catch (error) {
    console.error("[MEMBERS_LIST]", error)
    return NextResponse.json({ error: "Failed to fetch members list" }, { status: 500 })
  }
}

