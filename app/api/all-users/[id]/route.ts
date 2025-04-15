import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { prisma } from "@/lib/prisma"

const prismaClient = new PrismaClient();

// READ: Get a single user by ID
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await prismaClient.user.findUnique({
      where: { id: parseInt(params.id) },
      select: {
        id: true,
        memberId: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        joinedDate: true,
        // Add other fields as needed, but be cautious with sensitive information
      },
    });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json(user);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error fetching user' }, { status: 500 });
  }
}

// UPDATE: Update a user by ID
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const userId = parseInt(params.id)

    if (!userId) {
      return NextResponse.json(
        { error: "Invalid user ID" },
        { status: 400 }
      )
    }

    // Update user details
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        primaryContact: body.primaryContact,
        residentialAddress: body.residentialAddress,
        nrcPassportNumber: body.nrcPassportNumber,
      },
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    )
  }
}

// DELETE: Delete a user by ID
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await prismaClient.user.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error deleting user' }, { status: 500 });
  }
}

