import { NextResponse } from "next/server"
import { auth, currentUser } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"
import { Knock } from "@knocklabs/node"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ groupId: string }> | { groupId: string } }
) {
  try {
    // Handle params as either a Promise or direct object
    const resolvedParams = 'then' in params ? await params : params;
    const groupId = resolvedParams.groupId;
    
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the user from the database
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const groupIdNum = parseInt(groupId);
    if (isNaN(groupIdNum)) {
      return NextResponse.json({ error: 'Invalid group ID' }, { status: 400 });
    }

    // Check if the cooperative exists
    const cooperative = await prisma.cooperative.findUnique({
      where: { id: groupIdNum }
    });

    if (!cooperative) {
      return NextResponse.json({ error: 'Cooperative not found' }, { status: 404 });
    }

    // Check if the user already has a pending or approved membership
    const existingMembership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        cooperativeId: groupIdNum,
        status: { in: ['PENDING', 'APPROVED'] }
      }
    });

    if (existingMembership) {
      return NextResponse.json(
        { 
          error: 'You already have a pending or approved membership in this cooperative',
          status: existingMembership.status
        },
        { status: 400 }
      );
    }

    // Create a new membership request
    const membership = await prisma.cooperativeMember.create({
      data: {
        userId: user.id,
        cooperativeId: groupIdNum,
        status: 'PENDING',
        role: 'MEMBER',
        joinedDate: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Membership request submitted successfully',
      membership
    });
  } catch (error) {
    console.error('Error joining cooperative:', error);
    return NextResponse.json(
      { error: 'Failed to join cooperative' },
      { status: 500 }
    );
  }
}