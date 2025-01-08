import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { auth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/nextjs/server';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    // Get the authenticated user's ID from Clerk
    const userid = getCurrentUser();
    
    if (!userid) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Find the user in your database using clerkUserId
    const dbUser = await prisma.user.findFirst({
      where: { clerkUserId: userid },
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found in database' }, { status: 404 });
    }

    // Check if user is requesting their own data or has admin privileges
    // if (params?.id !== dbUser.id.toString() && dbUser.role !== 'ADMIN') {
    //   return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    // }

    const requestedUser = await prisma.user.findUnique({
      where: { clerkUserId: dbUser.clerkUserId},
      select: {
        id: true,
        memberId: true,
        status: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        primaryContact: true,
        joinedDate: true
      }
    });

    if (!requestedUser) {
      return NextResponse.json({ error: 'Requested user not found' }, { status: 404 });
    }

    return NextResponse.json(requestedUser);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const userid = getCurrentUser();
    
    if (!userid) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Find the authenticated user in your database
    const dbUser = await prisma.user.findFirst({
      where: { clerkUserId: userid },
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found in database' }, { status: 404 });
    }

    // Only allow users to update their own data or admins to update any data
    // if (params.id !== dbUser.clerkUserId.toString() && dbUser.role !== 'ADMIN') {
    //   return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    // }

    const body = await request.json();
    
    // Update user in Prisma
    const updatedUser = await prisma.user.update({
      where: { id: dbUser.clerkUserId },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        status: body.status,
        role: body.role,
        primaryContact: body.primaryContact,
        // Add other fields as needed
      },
      select: {
        id: true,
        memberId: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        primaryContact: true,
        joinedDate: true,
      },
    });

    // Update Clerk user if needed
    if (updatedUser.clerkUserId) {
      await clerkClient.users.updateUser(updatedUser.clerkUserId, {
        firstName: body.firstName,
        lastName: body.lastName,
        emailAddresses: [{ email: body.email }],
      });
    }

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error updating user' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const userid = getCurrentUser();
    
    if (!userid) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Find the authenticated user in your database
    const dbUser = await prisma.user.findFirst({
      where: { clerkUserId: userid },
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found in database' }, { status: 404 });
    }

    // Only allow admins to delete users
    if (dbUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const userToDelete = await prisma.user.findUnique({
      where: { id: dbUser.clerkUserId },
    });

    if (!userToDelete) {
      return NextResponse.json({ error: 'User to delete not found' }, { status: 404 });
    }

    // Delete user from Prisma
    await prisma.user.delete({
      where: { id:dbUser.clerkUserId },
    });

    // Delete from Clerk if clerkUserId exists
    if (userToDelete.clerkUserId) {
      await clerkClient.users.deleteUser(userToDelete.clerkUserId);
    }

    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error deleting user' }, { status: 500 });
  }
}