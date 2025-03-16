import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';

export async function POST(
  req: Request,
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

    const cooperativeId = parseInt(groupId);

    if (isNaN(cooperativeId)) {
      return NextResponse.json({ error: 'Invalid cooperative ID' }, { status: 400 });
    }

    // Get the user from the database
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Find the pending membership request
    const membershipRequest = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        cooperativeId: cooperativeId,
        status: 'PENDING'
      }
    });

    if (!membershipRequest) {
      return NextResponse.json(
        { error: 'No pending membership request found for this cooperative' },
        { status: 404 }
      );
    }

    // Delete the membership request
    await prisma.cooperativeMember.delete({
      where: { id: membershipRequest.id }
    });

    return NextResponse.json({
      success: true,
      message: 'Membership request cancelled successfully'
    });
  } catch (error) {
    console.error('Error cancelling membership request:', error);
    return NextResponse.json(
      { error: 'Failed to cancel membership request' },
      { status: 500 }
    );
  }
} 