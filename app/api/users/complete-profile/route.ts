// app/api/users/complete-profile/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const  session =await auth();
    const id = session?.userId;

    if (!id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    const data = await req.json();

    // Validate required fields based on document type
    if (data.documentType === "IMAGE") {
      if (!data.nrcFrontImage || !data.nrcBackImage) {
        return new NextResponse("Both front and back NRC images are required", { status: 400 });
      }
    } else if (data.documentType === "PDF") {
      if (!data.nrcPdfDocument) {
        return new NextResponse("NRC PDF document is required", { status: 400 });
      }
    } else {
      return new NextResponse("Invalid document type", { status: 400 });
    }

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
          nrcFrontImage: data.documentType === "IMAGE" ? data.nrcFrontImage : null,
          nrcBackImage: data.documentType === "IMAGE" ? data.nrcBackImage : null,
          nrcPdfDocument: data.documentType === "PDF" ? data.nrcPdfDocument : null,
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
        nrcFrontImage: data.documentType === "IMAGE" ? data.nrcFrontImage : null,
        nrcBackImage: data.documentType === "IMAGE" ? data.nrcBackImage : null,
        nrcPdfDocument: data.documentType === "PDF" ? data.nrcPdfDocument : null,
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