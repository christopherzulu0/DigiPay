import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET() {
  try {
    const session  = await auth()
    if (!session || session.userId === null ) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    // Get all permissions
    const permissions = await prisma.permission.findMany({
      orderBy: {
        name: 'asc'
      }
    })

    // Group permissions by their prefix (e.g., "dashboard.view" -> "dashboard")
    const groupedPermissions = permissions.reduce((acc, permission) => {
      const group = permission.name.split('.')[0]
      if (!acc[group]) {
        acc[group] = []
      }
      acc[group].push({
        id: permission.id,
        name: permission.name,
        description: permission.description
      })
      return acc
    }, {} as Record<string, Array<{ id: number; name: string; description: string | null }>>)

    return NextResponse.json(groupedPermissions)
  } catch (error) {
    console.error('Error fetching permissions:', error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session  = await auth()
    if (!session || session.userId === null ) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const body = await req.json()
    const { name, description } = body

    if (!name) {
      return new NextResponse("Name is required", { status: 400 })
    }

    const permission = await prisma.permission.create({
      data: {
        name,
        description,
      },
      include: {
        _count: {
          select: {
            roles: true,
          },
        },
      },
    })

    return NextResponse.json(permission)
  } catch (error) {
    console.error("[PERMISSIONS_POST]", error)
    return new NextResponse("Internal error", { status: 500 })
  }
} 