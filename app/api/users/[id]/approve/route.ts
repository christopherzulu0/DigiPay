// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import {auth} from "@clerk/nextjs/server";

interface RouteParams {
  params: {
    id: string;
  };
}

export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // Get the session using Clerk's auth function
    const session = await auth();

    // Check if the user is authenticated
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the admin user from the database using the clerkUserId
    const adminUser = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
      },
    });

    // Check if the admin user exists
    if (!adminUser) {
      return NextResponse.json({ error: 'Admin user not found' }, { status: 404 });
    }

    // Check if user has admin privileges
    if (adminUser.role !== 'ADMIN') {
      // Create audit log for failed approval attempt
      await prisma.auditLog.create({
        data: {
          userId: adminUser.id,
          action: "APPROVE_USER",
          resource: "User",
          details: "Failed attempt to approve user: Insufficient privileges",
          status: "FAILED"
        }
      })
      return NextResponse.json(
        { error: 'Forbidden - Only admins can approve users' }, 
        { status: 403 }
      );
    }

    // Convert string ID to integer
    const targetUserId = parseInt(params.id, 10);

    // Validate that userId is a valid number
    if (isNaN(targetUserId)) {
      // Create audit log for failed approval attempt
      await prisma.auditLog.create({
        data: {
          userId: adminUser.id,
          action: "APPROVE_USER",
          resource: "User",
          details: `Failed attempt to approve user: Invalid user ID format (${params.id})`,
          status: "FAILED"
        }
      })
      return NextResponse.json(
        { error: "Invalid user ID format" },
        { status: 400 }
      );
    }

    // Get target user details for audit logging
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: {
        firstName: true,
        lastName: true,
        status: true
      }
    });

    if (!targetUser) {
      // Create audit log for failed approval attempt
      await prisma.auditLog.create({
        data: {
          userId: adminUser.id,
          action: "APPROVE_USER",
          resource: "User",
          details: `Failed attempt to approve user: User not found (ID: ${targetUserId})`,
          status: "FAILED"
        }
      })
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Update target user status to APPROVED
    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: {
        status: 'APPROVED',
      },
      select: {
        id: true,
        memberId: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        joinedDate: true,
      },
    });

    // Create audit log for successful approval
    await prisma.auditLog.create({
      data: {
        userId: adminUser.id,
        action: "APPROVE_USER",
        resource: "User",
        details: `Approved user: ${targetUser.firstName} ${targetUser.lastName} (Previous status: ${targetUser.status})`,
        status: "SUCCESS"
      }
    });

    return NextResponse.json(updatedUser);
    
  } catch (error) {
    console.error('Error approving user:', error);
    
    // Check if error is a Prisma error for record not found
    if ((error as any)?.code === 'P2025') {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 