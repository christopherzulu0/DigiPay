import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/nextjs/server';

// GET: Get user by ID 
export async function GET(request: Request, { params }: { params: { id: string } }) {
  console.log('GET: Attempting to fetch user data');
  try {
    // Get the session using Clerk's auth function
    const session = await auth();

    // Check if the user is authenticated
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the user from the database using the clerkUserId
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
        nrcPassportImage: true,

      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }


    const transformedUser = {
      ...user,
      nrcPassportImage: user.nrcPassportImage?.length > 0
        ? Buffer.from(user.nrcPassportImage).toString('base64')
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
    // Get the session using Clerk's auth function
    const session = await auth();

    // Check if the user is authenticated
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the user from the database using the clerkUserId
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }



    const body = await request.json();
    console.log('PUT: Received body:', body);

    const updatedUser = await prisma.user.update({
      where: { id: user?.id },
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
    if (updatedUser.clerkUserId ) {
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
    // Get the session using Clerk's auth function
    const session = await auth();

    // Check if the user is authenticated
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the user from the database using the clerkUserId
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();

    const users = await prisma.user.create({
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
    return NextResponse.json(users);
  } catch (error) {
    console.error('POST: Error creating user:', error);
    return NextResponse.json({ error: 'Error creating user' }, { status: 500 });
  }
}

// DELETE: Delete user by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  console.log('DELETE: Attempting to delete user');
  try {
// Get the session using Clerk's auth function
    const session = await auth();

    // Check if the user is authenticated
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the user from the database using the clerkUserId
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }


    const userToDelete = await prisma.user.findUnique({
      where: { id: user?.id },
    });

    if (!userToDelete) {
      return NextResponse.json({ error: 'User to delete not found' }, { status: 404 });
    }

    // Delete user from your database
    await prisma.user.delete({
      where: { id: user?.id },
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