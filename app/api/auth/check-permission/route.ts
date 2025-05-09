import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"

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

    try {
      // Explicitly connect to the database before making queries
      await prisma.$connect()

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
    } catch (dbError) {
      // Handle database-specific errors
      if (dbError instanceof Prisma.PrismaClientInitializationError) {
        console.error("Database connection error:", dbError)
        return NextResponse.json(
          { 
            error: "Database connection error", 
            message: "Unable to connect to the database. Please try again later.",
            details: dbError.message
          },
          { status: 503 } // Service Unavailable
        )
      } else if (dbError instanceof Prisma.PrismaClientKnownRequestError) {
        console.error("Prisma known request error:", dbError)
        return NextResponse.json(
          { 
            error: "Database query error", 
            message: "An error occurred while querying the database.",
            code: dbError.code,
            details: dbError.message
          },
          { status: 500 }
        )
      } else {
        // Re-throw other database errors to be caught by the outer catch block
        throw dbError
      }
    }
  } catch (error) {
    console.error("Error checking permission:", error)
    return NextResponse.json(
      { 
        error: "Failed to check permission",
        message: "An unexpected error occurred while checking permissions.",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}
