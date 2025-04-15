import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  req: Request,
  { params }: { params: { roleId: string } }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const role = await prisma.role.findUnique({
      where: {
        id: parseInt(params.roleId),
      },
      include: {
        permissions: true,
        _count: {
          select: {
            users: true,
            permissions: true,
          },
        },
      },
    })

    if (!role) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    return NextResponse.json(role)
  } catch (error) {
    console.error("[ROLE_GET]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { roleId: string } }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const body = await req.json()
    const { name, description, permissions } = body

    const currentRole = await prisma.role.findUnique({
      where: {
        id: parseInt(params.roleId),
      },
      include: {
        permissions: true
      }
    })

    if (!currentRole) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    const role = await prisma.role.update({
      where: {
        id: parseInt(params.roleId),
      },
      data: {
        name,
        description,
        permissions: {
          set: permissions?.map((id: number) => ({ id })) || [],
        },
      },
      include: {
        permissions: true,
        _count: {
          select: {
            users: true,
            permissions: true,
          },
        },
      },
    })

    const changes = []
    if (name !== currentRole.name) {
      changes.push(`name from "${currentRole.name}" to "${name}"`)
    }
    if (description !== currentRole.description) {
      changes.push(`description from "${currentRole.description}" to "${description}"`)
    }
    
    const currentPermissionIds = currentRole.permissions.map(p => p.id)
    const newPermissionIds = permissions || []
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
    console.error("[ROLE_PATCH]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { roleId: string } }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const role = await prisma.role.findUnique({
      where: {
        id: parseInt(params.roleId),
      },
      include: {
        _count: {
          select: {
            users: true,
          },
        },
      },
    })

    if (!role) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    if (role.isSystem) {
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
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: "DELETE_ROLE",
          resource: "Role",
          details: `Failed attempt to delete role with assigned users: ${role.name}`,
          status: "FAILED"
        }
      })
      return NextResponse.json({ error: "Cannot delete role with assigned users" }, { status: 400 })
    }

    await prisma.role.delete({
      where: {
        id: parseInt(params.roleId),
      },
    })

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "DELETE_ROLE",
        resource: "Role",
        details: `Successfully deleted role: ${role.name}`,
        status: "SUCCESS"
      }
    })

    return NextResponse.json(null, { status: 204 })
  } catch (error) {
    console.error("[ROLE_DELETE]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
} 