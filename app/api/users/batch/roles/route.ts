import { NextResponse } from 'next/server'
import { prisma } from "@/lib/prisma"
import { auth } from "@clerk/nextjs/server"

export async function PUT(request: Request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Find the user in our database using the Clerk user ID
    const adminUser = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    })

    if (!adminUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const body = await request.json()
    
    if (!body || !body.userIds || !Array.isArray(body.userIds) || !body.role) {
      return NextResponse.json(
        { error: 'User IDs array and role are required' },
        { status: 400 }
      )
    }

    const { userIds, role } = body

    // Check if the role exists
    const existingRole = await prisma.role.findUnique({
      where: { name: role }
    })

    if (!existingRole) {
      // Create audit log for failed role assignment
      await prisma.auditLog.create({
        data: {
          userId: adminUser.id,
          action: "ASSIGN_ROLE",
          resource: "Role",
          details: `Failed to assign role "${role}" to users: Role not found`,
          status: "FAILED"
        }
      })
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    // Get user details for audit logging
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, firstName: true, lastName: true }
    })

    // Update each user one by one to handle errors individually
    const results = await Promise.all(
      userIds.map(async (userId: number) => {
        try {
          // Connect the role to the user
          await prisma.user.update({
            where: { id: userId },
            data: {
              roles: {
                connect: { name: role }
              }
            }
          })
          return { userId, success: true }
        } catch (error) {
          console.error(`Error updating role for user ${userId}:`, error)
          return { userId, success: false, error: "Failed to update role" }
        }
      })
    )

    const success = results.filter(r => r.success)
    const failed = results.filter(r => !r.success)

    // Create audit log for role assignment
    const userNames = users.map(u => `${u.firstName} ${u.lastName}`).join(", ")
    await prisma.auditLog.create({
      data: {
        userId: adminUser.id,
        action: "ASSIGN_ROLE",
        resource: "Role",
        details: `Assigned role "${role}" to users: ${userNames}. Success: ${success.length}, Failed: ${failed.length}`,
        status: success.length > 0 ? "SUCCESS" : "FAILED"
      }
    })

    return NextResponse.json({
      message: `Role assignment completed: ${success.length} successful, ${failed.length} failed`,
      success,
      failed
    })
  } catch (error) {
    console.error('Error in batch role assignment:', error)
    return NextResponse.json(
      { error: 'Failed to assign roles' },
      { status: 500 }
    )
  }
} 