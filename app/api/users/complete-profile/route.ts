import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Knock } from "@knocklabs/node";

export async function POST(req: Request) {
  try {
    // 1. Fix the environment variable name
    const knockApiKey = process.env.KNOCK_SECRET_API_KEY;
    if (!knockApiKey) {
      console.error("Knock API key is missing");
      return new NextResponse("Server configuration error", { status: 500 });
    }
    
    const knock = new Knock(knockApiKey);
    const session = await auth();
    const clerkUser = await currentUser();
  
    const id = session?.userId;

    if (!id || !clerkUser) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    
    // 2. Validate request body
    let data;
    try {
      data = await req.json();
      if (!data || typeof data !== 'object') {
        return new NextResponse("Invalid request body", { status: 400 });
      }
    } catch (error) {
      return new NextResponse("Invalid JSON in request body", { status: 400 });
    }

    // 3. Validate required fields
    if (!data.firstName || !data.lastName) {
      return new NextResponse("First name and last name are required", { status: 400 });
    }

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

    // 4. Validate date format before parsing
    let dobDate;
    try {
      if (data.dob) {
        dobDate = new Date(data.dob);
        if (isNaN(dobDate.getTime())) {
          return new NextResponse("Invalid date format for date of birth", { status: 400 });
        }
      }
    } catch (error) {
      return new NextResponse("Invalid date format for date of birth", { status: 400 });
    }

    // First check if user exists
    const existingUser = await prisma.user.findUnique({
      where: {
        clerkUserId: id,
      },
    });

    let user;
    if (!existingUser) {
      // Create user if they don't exist
      user = await prisma.user.create({
        data: {
          clerkUserId: id,
          email: data.email || '',
          firstName: data.firstName,
          lastName: data.lastName,
          memberId: `MEM${Math.floor(Math.random() * 1000000)}`,
          nrcPassportNumber: data.nrcPassportNumber || '',
          nrcFrontImage: data.documentType === "IMAGE" ? data.nrcFrontImage : null,
          nrcBackImage: data.documentType === "IMAGE" ? data.nrcBackImage : null,
          nrcPdfDocument: data.documentType === "PDF" ? data.nrcPdfDocument : null,
          residentialAddress: data.residentialAddress || '',
          gender: data.gender || '',
          dob: dobDate || new Date(),
          primaryContact: data.primaryContact || '',
          password: '', // Since we're using Clerk
          status: 'PENDING',
        },
      });
    } else {
      // Update existing user
      user = await prisma.user.update({
        where: {
          clerkUserId: id,
        },
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          nrcPassportNumber: data.nrcPassportNumber || '',
          nrcFrontImage: data.documentType === "IMAGE" ? data.nrcFrontImage : null,
          nrcBackImage: data.documentType === "IMAGE" ? data.nrcBackImage : null,
          nrcPdfDocument: data.documentType === "PDF" ? data.nrcPdfDocument : null,
          residentialAddress: data.residentialAddress || '',
          gender: data.gender || '',
          dob: dobDate || new Date(),
          primaryContact: data.primaryContact || '',
          status: 'PENDING',
        },
      });
    }

    // 5. Fix the Knock workflow trigger - ensure all required fields are present and valid
    try {
      // Make sure we have a valid payload for Knock
      const knockData = {
        data: {
          firstName: data.firstName || 'User',
          lastName: data.lastName || '',
        },
        recipients: [
          {
            id: id,
            name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim(),
            email: clerkUser.emailAddresses[0]?.emailAddress || data.email || '',
          }
        ],
      };
      
      // Validate the payload before sending
      if (!knockData.data || !knockData.recipients || !knockData.recipients[0].id) {
        console.error("Invalid Knock payload:", knockData);
      } else {
        await knock.workflows.trigger('new-user', knockData);
      }
    } catch (knockError) {
      console.error("Error triggering Knock workflow:", knockError);
      // Continue execution - don't fail the request if notification fails
    }

    return NextResponse.json(user);
  } catch (error) {
    // 6. Improve error logging with more details
    console.error("Error completing profile:", error instanceof Error ? error.message : "Unknown error");
    
    // Return more specific error information in development
    if (process.env.NODE_ENV === 'development') {
      return new NextResponse(`Error: ${error.message || "Unknown error"}`, { status: 500 });
    }
    
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}