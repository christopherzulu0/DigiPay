import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { auth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/nextjs/server';


export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle params as either a Promise or direct object
    const resolvedParams = 'then' in params ? await params : params;
    const id = resolvedParams.id;
    
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if the requested user ID matches the authenticated user's ID
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true, role: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Only allow users to access their own data unless they are an admin
    const requestedUserId = parseInt(id);
    if (isNaN(requestedUserId)) {
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    if (user.id !== requestedUserId && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const userData = await prisma.user.findUnique({
      where: { id: requestedUserId },
      include: {
        profile: true,
        kyc: true,
        cooperatives: {
          include: {
            cooperative: true
          }
        }
      }
    });

    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(userData);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user data' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle params as either a Promise or direct object
    const resolvedParams = 'then' in params ? await params : params;
    const id = resolvedParams.id;
    
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if the requested user ID matches the authenticated user's ID
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true, role: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Only allow users to update their own data unless they are an admin
    const requestedUserId = parseInt(id);
    if (isNaN(requestedUserId)) {
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    if (user.id !== requestedUserId && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const body = await request.json();
    
    // Update user data
    const updatedUser = await prisma.user.update({
      where: { id: requestedUserId },
      data: {
        ...body,
        // Ensure we don't update sensitive fields like clerkUserId
        clerkUserId: undefined,
        role: user.role === 'ADMIN' ? body.role : undefined
      },
      include: {
        profile: true,
        kyc: true
      }
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Failed to update user data' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle params as either a Promise or direct object
    const resolvedParams = 'then' in params ? await params : params;
    const id = resolvedParams.id;
    
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only allow admins to delete users
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { role: true }
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const requestedUserId = parseInt(id);
    if (isNaN(requestedUserId)) {
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    // Delete the user
    await prisma.user.delete({
      where: { id: requestedUserId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}