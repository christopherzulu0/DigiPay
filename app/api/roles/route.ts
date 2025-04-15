import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const roles = await prisma.role.findMany({
      include: {
        permissions: {
          select: {
            id: true,
            name: true,
            description: true
          }
        },
        users: {
          select: {
            id: true
          }
        },
        _count: {
          select: {
            users: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    // Format the data to match what the UI component expects
    const formattedRoles = roles.map(role => ({
      id: role.id,
      name: role.name,
      description: role.description || "",
      userCount: role._count.users,
      isSystem: role.isSystem,
      permissions: role.permissions.map(perm => perm.name),
      lastModified: role.updatedAt.toISOString()
    }))

    return NextResponse.json(formattedRoles)
  } catch (error) {
    console.error('Error fetching roles:', error)
    return NextResponse.json(
      { error: 'Failed to fetch roles' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Find the user in our database using the Clerk user ID
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const body = await req.json()
    const { name, description, permissions = [], isSystem = false } = body

    // Validate required fields
    if (!name || !description) {
      return NextResponse.json({ 
        error: "Missing required fields",
        details: {
          name: !name ? "Name is required" : null,
          description: !description ? "Description is required" : null
        }
      }, { status: 400 })
    }

    // Filter out any null or invalid permission IDs
    const validPermissionIds = permissions
      .filter((permissionId: any) => permissionId !== null && typeof permissionId === 'number')
      .map((permissionId: number) => ({ id: permissionId }))

    const role = await prisma.role.create({
      data: {
        name,
        description,
        isSystem,
        permissions: validPermissionIds.length > 0 ? {
          connect: validPermissionIds
        } : undefined
      },
      include: {
        permissions: true,
        _count: {
          select: {
            users: true
          }
        }
      }
    })

    // Create audit log for role creation
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "CREATE_ROLE",
        resource: "Role",
        details: `Created new role "${role.name}" with ${validPermissionIds.length} permissions${isSystem ? " (System Role)" : ""}`,
        status: "SUCCESS"
      }
    })

    // Transform response to match format expected by frontend
    const responseRole = {
      ...role,
      permissions: role.permissions.map((p: { name: string }) => p.name),
      userCount: role._count.users,
      lastModified: role.updatedAt.toISOString()
    };

    return NextResponse.json(responseRole)
  } catch (error) {
    console.error("[ROLES_POST]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Find the user in our database using the Clerk user ID
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const body = await req.json()
    const { id, name, description, permissions } = body

    // Validate required fields
    if (!id || !name || !description) {
      return NextResponse.json({ 
        error: "Missing required fields",
        details: {
          id: !id ? "Role ID is required" : null,
          name: !name ? "Name is required" : null,
          description: !description ? "Description is required" : null
        }
      }, { status: 400 })
    }

    // Get the current role to compare changes
    const currentRole = await prisma.role.findUnique({
      where: { id },
      include: {
        permissions: true
      }
    })

    if (!currentRole) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    // Filter out any null or invalid permission IDs
    const validPermissionIds = permissions
      .filter((permissionId: number) => permissionId !== null && typeof permissionId === 'number')
      .map((permissionId: number) => ({ id: permissionId }))

    const role = await prisma.role.update({
      where: { id },
      data: {
        name,
        description,
        permissions: {
          set: validPermissionIds
        }
      },
      include: {
        permissions: true,
        _count: {
          select: {
            users: true
          }
        }
      }
    })

    // Create audit log for role update
    const changes = []
    if (name !== currentRole.name) {
      changes.push(`name from "${currentRole.name}" to "${name}"`)
    }
    if (description !== currentRole.description) {
      changes.push(`description from "${currentRole.description}" to "${description}"`)
    }
    
    const currentPermissionIds = currentRole.permissions.map(p => p.id)
    const newPermissionIds = validPermissionIds.map(p => p.id)
    const addedPermissions = newPermissionIds.filter(id => !currentPermissionIds.includes(id))
    const removedPermissions = currentPermissionIds.filter(id => !newPermissionIds.includes(id))
    
    if (addedPermissions.length > 0) {
      changes.push(`added permissions: ${addedPermissions.join(", ")}`)
    }
    if (removedPermissions.length > 0) {
      changes.push(`removed permissions: ${removedPermissions.join(", ")}`)
    }

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "UPDATE_ROLE",
        resource: "Role",
        details: `Updated role "${role.name}": ${changes.join("; ")}`,
        status: "SUCCESS"
      }
    })

    return NextResponse.json(role)
  } catch (error) {
    console.error("[ROLES_PUT]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Find the user in our database using the Clerk user ID
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Role ID is required" }, { status: 400 })
    }

    // Get the role before deleting to include in audit log
    const role = await prisma.role.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: {
            users: true
          }
        }
      }
    })

    if (!role) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    if (role.isSystem) {
      // Create audit log for failed deletion attempt
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: "DELETE_ROLE",
          resource: "Role",
          details: `Failed attempt to delete system role: ${role.name}`,
          status: "FAILED"
        }
      })
      return NextResponse.json({ error: "Cannot delete system role" }, { status: 400 })
    }

    if (role._count.users > 0) {
      // Create audit log for failed deletion attempt
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: "DELETE_ROLE",
          resource: "Role",
          details: `Failed attempt to delete role with ${role._count.users} assigned users: ${role.name}`,
          status: "FAILED"
        }
      })
      return NextResponse.json({ error: "Cannot delete role with assigned users" }, { status: 400 })
    }

    // Delete the role
    await prisma.role.delete({
      where: { id: parseInt(id) }
    })

    // Create audit log for successful deletion
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "DELETE_ROLE",
        resource: "Role",
        details: `Successfully deleted role: ${role.name}`,
        status: "SUCCESS"
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[ROLES_DELETE]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
} 