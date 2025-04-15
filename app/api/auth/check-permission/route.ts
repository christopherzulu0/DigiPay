import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const authObj = await auth()
    console.log("Auth object:", authObj)
    const { userId } = authObj
    
    if (!userId) {
      console.log("No userId found in auth session")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("Checking permission for userId:", userId)
    const { permission } = await req.json()
    console.log("Permission to check:", permission)

    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      include: {
        roles: {
          include: {
            permissions: true
          }
        }
      }
    })

    console.log("User from database:", user)
    console.log("User roles:", user?.roles)
    console.log("User permissions:", user?.roles.flatMap(role => role.permissions))

    if (!user) {
      console.log("User not found in database for userId:", userId)
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const hasPermission = user.roles.some(role => 
      role.permissions.some(p => p.name === permission)
    )

    console.log("Permission check result:", hasPermission)
    return NextResponse.json({ hasPermission })
  } catch (error) {
    console.error("Error checking permission:", error)
    return NextResponse.json(
      { error: "Failed to check permission" },
      { status: 500 }
    )
  }
} 