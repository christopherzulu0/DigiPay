import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/nextjs/server';

// GET: Get user by ID 
export async function GET(request: Request, { params }: { params: { id: string } }) {
  console.log('GET: Attempting to fetch user data');
  try {
    const { userId } = auth();
    console.log('GET: Clerk userId:', userId);

    if (!userId) {
      console.log('GET: No authenticated user');
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // First find the authenticated user to check permissions
    const authUser = await prisma.user.findFirst({
      where: { clerkUserId: userId },
    });

    if (!authUser) {
      console.log('GET: Authenticated user not found in database');
      return NextResponse.json({ error: 'User not found in database' }, { status: 404 });
    }

    // If requesting own profile or user is admin, proceed
    if (params.id !== authUser.id.toString() && authUser.role !== 'ADMIN') {
      console.log('GET: Unauthorized access attempt');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const requestedUser = await prisma.user.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!requestedUser) {
      return NextResponse.json({ error: 'Requested user not found' }, { status: 404 });
    }

    const transformedUser = {
      ...requestedUser,
      nrcPassportImage: requestedUser.nrcPassportImage?.length > 0
        ? Buffer.from(requestedUser.nrcPassportImage).toString('base64')
        : null,
    };

    return NextResponse.json(transformedUser);
  } catch (error) {
    console.error('GET: Error fetching user:', error);
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}

// PUT: Update user by ID
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  console.log('PUT: Attempting to update user');
  try {
    const { userId } = auth();
    console.log('PUT: Clerk userId:', userId);

    if (!userId) {
      console.log('PUT: No authenticated user');
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Find the authenticated user
    const authUser = await prisma.user.findFirst({
      where: { clerkUserId: userId },
    });

    if (!authUser) {
      console.log('PUT: Authenticated user not found in database');
      return NextResponse.json({ error: 'User not found in database' }, { status: 404 });
    }

    // Check permissions
    if (params.id !== authUser.id.toString() && authUser.role !== 'ADMIN') {
      console.log('PUT: Unauthorized update attempt');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    console.log('PUT: Received body:', body);

    const updatedUser = await prisma.user.update({
      where: { id: parseInt(params.id) },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        primaryContact: body.primaryContact,
        residentialAddress: body.residentialAddress,
        dob: new Date(body.dob),
        // Add other fields as needed
      },
    });

    // If updating own profile, sync with Clerk
    if (updatedUser.clerkUserId) {
      await clerkClient.users.updateUser(updatedUser.clerkUserId, {
        firstName: body.firstName,
        lastName: body.lastName,
      });
    }

    console.log('PUT: User updated successfully');
    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('PUT: Error updating user:', error);
    return NextResponse.json({ error: 'Error updating user' }, { status: 500 });
  }
}

// POST: Create a new user
export async function POST(request: Request) {
  console.log('POST: Attempting to create a new user');
  try {
    const { userId } = auth();
    const body = await request.json();
    console.log('POST: Received body:', body);

    if (!userId) {
      console.log('POST: No authenticated user');
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Check if the authenticated user is an admin
    const authUser = await prisma.user.findFirst({
      where: { clerkUserId: userId },
    });

    if (!authUser || authUser.role !== 'ADMIN') {
      console.log('POST: Unauthorized user creation attempt');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const user = await prisma.user.create({
      data: {
        memberId: `MEM${Math.floor(Math.random() * 1000000)}`,
        firstName: body.firstName,
        lastName: body.lastName,
        nrcPassportNumber: body.nrcPassportNumber,
        nrcPassportImage: body.nrcPassportImage ? Buffer.from(body.nrcPassportImage) : Buffer.from(''),
        residentialAddress: body.residentialAddress,
        gender: body.gender,
        dob: new Date(body.dob),
        primaryContact: body.primaryContact,
        email: body.email,
        joinedDate: new Date(),
        status: 'PENDING',
        role: 'MEMBER',
        clerkUserId: body.clerkUserId, // If linking to existing Clerk user
        password: 'defaultPassword123', // Note: Implement proper password handling
      },
    });

    console.log('POST: User created successfully');
    return NextResponse.json(user);
  } catch (error) {
    console.error('POST: Error creating user:', error);
    return NextResponse.json({ error: 'Error creating user' }, { status: 500 });
  }
}

// DELETE: Delete user by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  console.log('DELETE: Attempting to delete user');
  try {
    const { userId } = auth();
    console.log('DELETE: Clerk userId:', userId);

    if (!userId) {
      console.log('DELETE: No authenticated user');
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Check if the authenticated user is an admin
    const authUser = await prisma.user.findFirst({
      where: { clerkUserId: userId },
    });

    if (!authUser || authUser.role !== 'ADMIN') {
      console.log('DELETE: Unauthorized deletion attempt');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const userToDelete = await prisma.user.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!userToDelete) {
      return NextResponse.json({ error: 'User to delete not found' }, { status: 404 });
    }

    // Delete user from your database
    await prisma.user.delete({
      where: { id: parseInt(params.id) },
    });

    // If the user has a Clerk ID, delete from Clerk as well
    if (userToDelete.clerkUserId) {
      await clerkClient.users.deleteUser(userToDelete.clerkUserId);
    }

    console.log('DELETE: User deleted successfully');
    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('DELETE: Error deleting user:', error);
    return NextResponse.json({ error: 'Error deleting user' }, { status: 500 });
  }
}