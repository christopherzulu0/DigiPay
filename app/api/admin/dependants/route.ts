import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server'

// CREATE: Create a new dependent
// export async function POST(request: Request) {
//   try {
//     const session = await auth();

//     if (!session || !session.userId) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
//     }

//     const user = await prisma.user.findUnique({
//       where: {
//         clerkUserId: session.userId
//       },
//       select: {
//         id: true,
//         role: true,
//         clerkUserId: true,
//       }
//     });

//     if (!user) {
//       return NextResponse.json({ error: "User not found" }, { status: 404 });
//     }

//     const body = await request.json();

//     // Validate required fields
//     const requiredFields = ['firstName', 'lastName', 'relationship'];
//     for (const field of requiredFields) {
//       if (!body[field]) {
//         return NextResponse.json({ error: `${field} is required` }, { status: 400 });
//       }
//     }

//     // Validate and parse date
//     let dob;
//     if (body.dob) {
//       dob = new Date(body.dob);
//       if (isNaN(dob.getTime())) {
//         return NextResponse.json({ error: 'Invalid date format for dob' }, { status: 400 });
//       }
//     }

//     const dependent = await prisma.dependent.create({
//       data: {
//         userId: user?.id,
//         dependentMemberId: `DEP${Math.floor(Math.random() * 1000000)}`,
//         firstName: body.firstName,
//         lastName: body.lastName,
//         relationship: body.relationship,
//         nrcPassportBirthRecordNumber: body.nrcPassportBirthRecordNumber || 'TBD',
//         nrcPassportBirthRecordImage: body.nrcPassportBirthRecordImage || '',
//         residentialAddress: body.residentialAddress || 'Same as guardian',
//         gender: body.gender || 'Unspecified',
//         dob: dob,
//         primaryContact: body.primaryContact,
//         email: body.email,
//       },
//       include: {
//         user: {
//           select: {
//             email: true,
//             firstName: true,
//             lastName: true
//           }
//         }
//       }
//     });

//     return NextResponse.json(dependent);
//   } catch (error) {
//     console.error('Error creating dependent:', error);
//     return NextResponse.json({ error: 'Error creating dependent' }, { status: 500 });
//   }
// }

// READ: Get dependents for the current user or all dependents for admin
export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
      }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get the URL object to parse query parameters
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');

    // Build the where clause based on user role and userId parameter
    let whereClause: { userId?: number } = {};
    if (user.role !== 'ADMIN') {
      // Regular users can only see their own dependents
      whereClause = { userId: user.id };
    } else if (userId) {
      // Admins can filter by specific user
      const parsedUserId = parseInt(userId);
      if (isNaN(parsedUserId)) {
        return NextResponse.json({ error: 'Invalid userId parameter' }, { status: 400 });
      }
      whereClause = { userId: parsedUserId };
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
// export async function PUT(request: Request) {
//   try {
//     const session = await auth();

//     if (!session || !session.userId) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
//     }

//     const user = await prisma.user.findUnique({
//       where: {
//         clerkUserId: session.userId
//       },
//       select: {
//         id: true,
//         role: true,
//         clerkUserId: true,
//       }
//     });

//     if (!user) {
//       return NextResponse.json({ error: "User not found" }, { status: 404 });
//     }

//     const body = await request.json();
//     const { id, ...updateData } = body;

//     if (!id) {
//       return NextResponse.json({ error: 'Dependent ID is required' }, { status: 400 });
//     }

//     // Validate and parse date
//     let dob;
//     if (updateData.dob) {
//       dob = new Date(updateData.dob);
//       if (isNaN(dob.getTime())) {
//         return NextResponse.json({ error: 'Invalid date format for dob' }, { status: 400 });
//       }
//     }

//     // Ensure the dependent belongs to the user or the user is an admin
//     const dependent = await prisma.dependent.findUnique({
//       where: { id: user?.id },
//       select: { userId: true }
//     });

//     if (!dependent) {
//       return NextResponse.json({ error: 'Dependent not found' }, { status: 404 });
//     }

//     if (user.role !== 'ADMIN' && dependent.userId !== user.id) {
//       return NextResponse.json({ error: 'Unauthorized to update this dependent' }, { status: 403 });
//     }

//     // Update the dependent
//     const updatedDependent = await prisma.dependent.update({
//       where: { id: parseInt(id) },
//       data: {
//         firstName: updateData.firstName,
//         lastName: updateData.lastName,
//         relationship: updateData.relationship,
//         nrcPassportBirthRecordNumber: updateData.nrcPassportBirthRecordNumber,
//         nrcPassportBirthRecordImage: updateData.nrcPassportBirthRecordImage,
//         residentialAddress: updateData.residentialAddress,
//         gender: updateData.gender,
//         dob: dob,
//         primaryContact: updateData.primaryContact,
//         email: updateData.email,
//       },
//       include: {
//         user: {
//           select: {
//             email: true,
//             firstName: true,
//             lastName: true
//           }
//         }
//       }
//     });

//     return NextResponse.json(updatedDependent);
//   } catch (error) {
//     console.error('Error updating dependent:', error);
//     return NextResponse.json({ error: 'Error updating dependent' }, { status: 500 });
//   }
// }

