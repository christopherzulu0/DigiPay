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
      return NextResponse.json(
        { error: 'Forbidden - Only admins can approve users' }, 
        { status: 403 }
      );
    }

    // Convert string ID to integer
    const targetUserId = parseInt(params.id, 10);

    // Validate that userId is a valid number
    if (isNaN(targetUserId)) {
      return NextResponse.json(
        { error: "Invalid user ID format" },
        { status: 400 }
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