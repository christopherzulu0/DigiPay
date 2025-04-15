import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user from our database
    const user = await prisma.user.findFirst({
      where: {
        clerkUserId: userId,
      }
    })

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    const data = await req.json()
    const { action, cooperativeId, ...actionData } = data

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      )
    }

    let result

    switch (action) {
      case "CREATE_COOPERATIVE":
        // Create the cooperative
        result = await prisma.cooperative.create({
          data: {
            name: actionData.name,
            description: actionData.description,
            groupRules: actionData.groupRules,
            monthlyContribution: Number(actionData.monthlyContribution),
            image: actionData.image,
            maxMembers: Number(actionData.maxMembers),
            minContribution: Number(actionData.minContribution),
            loanInterestRate: Number(actionData.loanInterestRate),
            allowNewMembers: actionData.allowNewMembers,
            requireKYC: actionData.requireKYC,
            createdById: user.id
          }
        })

        // Create the admin member if email is provided
        if (actionData.adminEmail) {
          const adminUser = await prisma.user.findUnique({
            where: { email: actionData.adminEmail }
          })

          if (adminUser) {
            await prisma.cooperativeMember.create({
              data: {
                userId: adminUser.id,
                cooperativeId: result.id,
                role: actionData.adminRole || "GROUP_ADMIN",
                status: "APPROVED"
              }
            })
          }
        }
        break

      case "UPDATE_SETTINGS":
        if (!cooperativeId) {
          return NextResponse.json(
            { error: "Cooperative ID is required for UPDATE_SETTINGS action" },
            { status: 400 }
          )
        }
        result = await prisma.cooperative.update({
          where: { id: cooperativeId },
          data: {
            allowNewMembers: actionData.allowNewMembers,
            requireKYC: actionData.requireKYC,
            maxMembers: Number(actionData.maxMembers),
            minContribution: Number(actionData.minContribution),
            loanInterestRate: Number(actionData.loanInterestRate),
          },
        })
        break

      case "ASSIGN_ADMIN":
        if (!cooperativeId || !actionData.userId) {
          return NextResponse.json(
            { error: "Cooperative ID and User ID are required for ASSIGN_ADMIN action" },
            { status: 400 }
          )
        }
        result = await prisma.cooperativeMember.update({
          where: {
            userId_cooperativeId: {
              userId: actionData.userId,
              cooperativeId,
            },
          },
          data: { role: "GROUP_ADMIN" },
        })
        break

      case "UPDATE_RULES":
        if (!cooperativeId || !actionData.groupRules) {
          return NextResponse.json(
            { error: "Cooperative ID and Group Rules are required for UPDATE_RULES action" },
            { status: 400 }
          )
        }
        result = await prisma.cooperative.update({
          where: { id: cooperativeId },
          data: { groupRules: actionData.groupRules },
        })
        break

      default:
        return NextResponse.json(
          { error: "Invalid action specified" },
          { status: 400 }
        )
    }

    // Log the activity
    await prisma.activity.create({
      data: {
        userId: user.id,
        cooperativeId: result.id,
        type: "SUPER_USER",
        action,
        details: `Super user performed ${action} on cooperative ${result.id}`,
      },
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error performing super user action:", error)
    return NextResponse.json(
      { error: "Failed to perform super user action" },
      { status: 500 }
    )
  }
} 