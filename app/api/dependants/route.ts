import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

const prisma = new PrismaClient();

// CREATE: Create a new dependent
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the user ID from the session email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const dependent = await prisma.dependent.create({
      data: {
        userId: user.id,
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

// READ: Get dependents for the current user
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // First get the user ID
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Then get their dependents
    const dependents = await prisma.dependent.findMany({
      where: { userId: user.id },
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