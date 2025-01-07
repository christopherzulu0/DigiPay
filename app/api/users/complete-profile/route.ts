// app/api/users/complete-profile/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const  session = auth();
    const id = (await session).userId;
    
    if (!id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    const data = await req.json();

    // First check if user exists
    const existingUser = await prisma.user.findUnique({
      where: {
        clerkUserId: id,
      },
    });

    if (!existingUser) {
      // Create user if they don't exist
      const user = await prisma.user.create({
        data: {
          clerkUserId: id,
          email: data.email || '',
          firstName: data.firstName,
          lastName: data.lastName,
          memberId: `MEM${Math.floor(Math.random() * 1000000)}`,
          nrcPassportNumber: data.nrcPassportNumber,
          nrcPassportImage: data.nrcPassportImage,
          residentialAddress: data.residentialAddress,
          gender: data.gender,
          dob: new Date(data.dob),
          primaryContact: data.primaryContact,
          password: '', // Since we're using Clerk
          status: 'PENDING',
        },
      });
      return NextResponse.json(user);
    }

    // Update existing user
    const updatedUser = await prisma.user.update({
      where: {
        clerkUserId: id,
      },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        nrcPassportNumber: data.nrcPassportNumber,
        nrcPassportImage: data.nrcPassportImage,
        residentialAddress: data.residentialAddress,
        gender: data.gender,
        dob: new Date(data.dob),
        primaryContact: data.primaryContact,
        status: 'PENDING',
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Error completing profile:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}