import { NextResponse } from 'next/server'
import { prisma } from "@/lib/prisma"
import { auth } from "@clerk/nextjs/server"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        roles: {
          select: {
            id: true,
            name: true,
            description: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ roles: user.roles })
  } catch (error) {
    console.error('Error fetching user roles:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user roles' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    

    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    const body = await request.json()
    
    if (!body || !body.roles || !Array.isArray(body.roles)) {
      return NextResponse.json(
        { error: 'Roles array is required' },
        { status: 400 }
      )
    }

    const { roles } = body

    // Find the user to ensure they exist
    const user = await prisma.user.findUnique({
      where: { id }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // First, remove all existing roles for this user
    await prisma.user.update({
      where: { id },
      data: {
        roles: {
          set: [] // Clear existing roles
        }
      }
    })

    // Then, connect the user to the specified roles
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        roles: {
          connect: roles.map((roleName: string) => ({
            name: roleName
          }))
        }
      },
      include: {
        roles: {
          select: {
            id: true,
            name: true,
            description: true
          }
        }
      }
    })

    return NextResponse.json({ 
      message: "User roles updated successfully",
      roles: updatedUser.roles
    })
  } catch (error) {
    console.error('Error updating user roles:', error)
    return NextResponse.json(
      { error: 'Failed to update user roles' },
      { status: 500 }
    )
  }
} 