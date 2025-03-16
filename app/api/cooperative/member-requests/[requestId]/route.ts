import { NextResponse } from "next/server"
import { auth, currentUser } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"
import { Knock } from "@knocklabs/node"

const knockApiKey = process.env.KNOCK_API_KEY;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ requestId: string }> | { requestId: string } }
) {
  try {
    // Handle params as either a Promise or direct object
    const resolvedParams = 'then' in params ? await params : params;
    const requestIdParam = resolvedParams.requestId;
    
    const { userId } = await auth();
    const clerkUser = await currentUser();

    if (!userId || !clerkUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const requestId = parseInt(requestIdParam);
    if (isNaN(requestId)) {
      return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
    }

    const body = await request.json();
    const { status } = body;

    if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be APPROVED or REJECTED" },
        { status: 400 }
      );
    }

    // Get the current user to check if they are an admin of the cooperative
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      include: {
        cooperatives: {
          include: {
            cooperative: true
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get the membership request
    const memberRequest = await prisma.cooperativeMember.findUnique({
      where: { id: requestId },
      include: {
        cooperative: true,
        user: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!memberRequest) {
      return NextResponse.json({ error: "Membership request not found" }, { status: 404 });
    }

    // Check if the current user is an admin of the cooperative
    const isAdmin = user.cooperatives.some(
      (membership: { cooperativeId: number; role: string }) =>
        membership.cooperativeId === memberRequest.cooperativeId &&
        membership.role === 'ADMIN'
    );

    if (!isAdmin) {
      return NextResponse.json(
        { error: "Only cooperative admins can update membership requests" },
        { status: 403 }
      );
    }

    // Update the membership request
    const updatedMember = await prisma.cooperativeMember.update({
      where: { id: requestId },
      data: { status },
      include: {
        cooperative: true,
        user: {
          include: {
            profile: true
          }
        }
      }
    });

    // Send notification using Knock
    try {
      if (knockApiKey && updatedMember.user.email) {
        const knock = new Knock(knockApiKey);
        
        // Prepare data for notification
        const notificationData = {
          action: status === 'APPROVED' ? 'approved' : 'rejected',
          cooperativeName: updatedMember.cooperative.name,
          adminName: `${user.firstName} ${user.lastName}`,
          updateDate: new Date().toISOString(),
        };
        
        // Set up recipients - both the admin who performed the action and the user whose status was changed
        const recipients = [
          { id: userId, email: clerkUser.emailAddresses[0]?.emailAddress },
          { 
            id: updatedMember.user.clerkUserId, 
            email: updatedMember.user.email 
          }
        ].filter(recipient => recipient.email); // Filter out any recipients without an email
        
        // Trigger the workflow
        await knock.workflows.trigger('member-request-status-update', {
          data: notificationData,
          recipients: recipients,
        });
      }
    } catch (error) {
      // Log the error but don't fail the request
      console.error('Error sending notification:', error);
    }

    return NextResponse.json(updatedMember);
  } catch (error) {
    console.error('Error updating membership request:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      { error: 'Failed to update membership request' },
      { status: 500 }
    );
  }
} 