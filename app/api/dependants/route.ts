import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {auth} from '@clerk/nextjs/server'

// CREATE: Create a new dependent
export async function POST(request: Request) {
  const session = await auth();

  if (!session || session.userId === null) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let user = await prisma.user.findUnique({
    where:{
      clerkUserId: session?.userId
    },
    select:{
      id:true,
      role:true,
      clerkUserId:true,

    }
  })
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

    const body = await request.json();
    const dependent = await prisma.dependent.create({
      data: {
        userId: user?.clerkUserId,
        dependentMemberId: `DEP${Math.floor(Math.random() * 1000000)}`,
        firstName: body.firstName,
        lastName: body.lastName,
        relationship: body.relationship,
        nrcPassportBirthRecordNumber: body.nrcPassportBirthRecordNumber || 'TBD',
        nrcPassportBirthRecordImage: body.nrcPassportBirthRecordImage || '',
        residentialAddress: body.residentialAddress || 'Same as guardian',
        gender: body.gender || 'Unspecified',
        dob: new Date(body.dob),
        primaryContact: body.primaryContact,
        email: body.email,
      },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    return NextResponse.json(dependent);
  } catch (error) {
    console.error('Error creating dependent:', error);
    return NextResponse.json({ error: 'Error creating dependent' }, { status: 500 });
  }
}

// READ: Get dependents for the current user or all dependents for admin
export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
        clerkUserId:true,

      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get the URL object to parse query parameters
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');

    // Build the where clause based on user role and userId parameter
    let whereClause = {};
    if (user.role !== 'ADMIN') {
      // Regular users can only see their own dependents
      whereClause = { userId: user.id };
    } else if (userId) {
      // Admins can filter by specific user
      whereClause = { userId: parseInt(userId) };
    }

    // Then get the dependents
    const dependents = await prisma.dependent.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: {
        firstName: 'asc'
      }
    });

    return NextResponse.json(dependents);
  } catch (error) {
    console.error('Error fetching dependents:', error);
    return NextResponse.json({ error: 'Error fetching dependents' }, { status: 500 });
  }
}

// UPDATE: Update a dependent by ID
export async function PUT(request: Request) {
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
        clerkUserId:true,

      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: 'Dependent ID is required' }, { status: 400 });
    }

    // Ensure date is properly formatted
    const dob = updateData.dob ? new Date(updateData.dob) : undefined;
    if (dob && isNaN(dob.getTime())) {
      return NextResponse.json({ error: 'Invalid date format' }, { status: 400 });
    }

    // Update the dependent
    const updatedDependent = await prisma.dependent.update({
      where: { userId: user?.clerkUserId },
      data: {
        firstName: updateData.firstName,
        lastName: updateData.lastName,
        relationship: updateData.relationship,
        nrcPassportBirthRecordNumber: updateData.nrcPassportBirthRecordNumber,
        nrcPassportBirthRecordImage: updateData.nrcPassportBirthRecordImage,
        residentialAddress: updateData.residentialAddress,
        gender: updateData.gender,
        dob: dob,
        primaryContact: updateData.primaryContact,
        email: updateData.email,
      },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    return NextResponse.json(updatedDependent);
  } catch (error) {
    console.error('Error updating dependent:', error);
    return NextResponse.json({ error: 'Error updating dependent' }, { status: 500 });
  }
}