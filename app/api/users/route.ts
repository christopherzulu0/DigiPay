import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/nextjs/server';

// GET all users (no restrictions)
export async function GET(request: Request) {
  // Check if this is a request for a specific user
  const url = new URL(request.url)
  const userId = url.searchParams.get('userId')

  try {
    if (userId) {
      // Get specific user (requires auth)
      const session = await auth();
      if (!session || session.userId === null) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const user = await prisma.user.findUnique({
        where: {
          clerkUserId: session.userId,
        },
        select: {
          id: true,
          role: true,
          clerkUserId: true,
          nrcFrontImage:true,
          nrcBackImage:true
        },
      });

      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      const transformedUser = {
        ...user,
        nrcFrontImage: user.nrcFrontImage?.length > 0
          ? Buffer.from(user.nrcFrontImage).toString('base64')
          : null,
      };

      return NextResponse.json(transformedUser);
    } else {
      // Get all users (no auth required)
      const users = await prisma.user.findMany({
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          primaryContact: true,
          joinedDate: true,
          status: true,
          roles: {
            select: {
              id: true,
              name: true,
              description: true
            }
          }
        },
        orderBy: {
          joinedDate: 'desc'
        }
      })

      // Format the data to match what the UI component expects
      const formattedUsers = users.map(user => ({
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        department: "Default", // You may want to update this if you have department data
        roles: user.roles.map(role => role.name),
        lastActive: user.joinedDate.toISOString(), // Using joinedDate as a placeholder for lastActive
        status: user.status
      }))

      return NextResponse.json(formattedUsers)
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

// PUT: Update user by ID
export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();

    const updatedUser = await prisma.user.update({
      where: { id: user?.id },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        primaryContact: body.primaryContact,
        residentialAddress: body.residentialAddress,
        dob: new Date(body.dob),
      },
    });

    if (updatedUser.clerkUserId) {
      await clerkClient.users.updateUser(updatedUser.clerkUserId, {
        firstName: body.firstName,
        lastName: body.lastName,
      });
    }

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Error updating user' }, { status: 500 });
  }
}

// POST: Create a new user
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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
        clerkUserId: body.clerkUserId,
        password: 'defaultPassword123',
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({ error: 'Error creating user' }, { status: 500 });
  }
}

// DELETE: Delete user
export async function DELETE(request: Request) {
  try {
    const session = await auth();
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userToDelete = await prisma.user.findUnique({
      where: { id: user?.id },
    });

    if (!userToDelete) {
      return NextResponse.json({ error: 'User to delete not found' }, { status: 404 });
    }

    await prisma.user.delete({
      where: { id: user?.id },
    });

    if (userToDelete.clerkUserId) {
      await clerkClient.users.deleteUser(userToDelete.clerkUserId);
    }

    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Error deleting user' }, { status: 500 });
  }
}