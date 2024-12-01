import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';

const prisma = new PrismaClient();

// CREATE: Create a new user
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await prisma.user.create({
      data: {
        memberId: `MEM${Math.floor(Math.random() * 1000000)}`, // Generate a random member ID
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
        status: 'Active',
        role: 'MEMBER',
        password: 'defaultPassword123' // You should implement proper password handling
      },
    });
    return NextResponse.json(user);
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({ error: 'Error creating user' }, { status: 500 });
  }
}

// UPDATE: Update user details
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        primaryContact: body.primaryContact,
        residentialAddress: body.residentialAddress,
        dob: new Date(body.dob),
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Error updating user' }, { status: 500 });
  }
}

// READ: Get user data
export async function GET(request: Request) {
  try {
    // Get the session
    const session = await getServerSession(authOptions);
    console.log('API: Session data:', session);

    if (!session?.user?.email) {
      console.log('API: No session or email found');
      return NextResponse.json({ error: 'Unauthorized or missing email' }, { status: 401 });
    }

    console.log('API: Looking up user with email:', session.user.email);

    // Find user by email
    let user = await prisma.user.findUnique({
      where: { 
        email: session.user.email 
      }
    });

    // If user doesn't exist, create them
    if (!user && session.user.name) {
      console.log('API: User not found, creating new user');
      const names = session.user.name.split(' ');
      const firstName = names[0];
      const lastName = names.slice(1).join(' ');

      try {
        user = await prisma.user.create({
          data: {
            email: session.user.email,
            firstName: firstName,
            lastName: lastName || 'User',
            nrcPassportNumber: 'TBD', // Placeholder
            residentialAddress: 'TBD', // Placeholder
            gender: 'Unspecified', // Placeholder
            dob: new Date(), // Placeholder
            primaryContact: 'TBD', // Placeholder
            joinedDate: new Date(),
            status: 'Active',
            role: 'MEMBER',
            nrcPassportImage: Buffer.from('') // Empty buffer instead of null
          }
        });
        console.log('API: Successfully created new user:', {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`
        });
      } catch (createError) {
        console.error('API: Error creating user:', createError);
        return NextResponse.json({ 
          error: 'Failed to create user',
          details: createError instanceof Error ? createError.message : 'Unknown error'
        }, { status: 500 });
      }
    }

    if (!user) {
      return NextResponse.json({ 
        error: 'Could not find or create user',
        debug: {
          searchEmail: session.user.email,
          sessionUser: session.user
        }
      }, { status: 404 });
    }

    // Transform the response to handle Bytes data
    const transformedUser = {
      ...user,
      nrcPassportImage: user.nrcPassportImage?.length > 0
        ? Buffer.from(user.nrcPassportImage).toString('base64')
        : null
    };

    console.log('API: Sending transformed user:', {
      id: transformedUser.id,
      email: transformedUser.email,
      name: `${transformedUser.firstName} ${transformedUser.lastName}`
    });

    return NextResponse.json(transformedUser);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ 
      error: 'Error fetching user',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}


