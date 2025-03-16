import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle params as either a Promise or direct object
    const resolvedParams = 'then' in params ? await params : params;
    const id = resolvedParams.id;
    
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const announcementId = parseInt(id);
    if (isNaN(announcementId)) {
      return NextResponse.json({ error: 'Invalid announcement ID' }, { status: 400 });
    }

    // Get the current user's ID for access control
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { 
        id: true,
        cooperatives: {
          where: { status: 'APPROVED' },
          select: { cooperativeId: true }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch the announcement with author and cooperative details
    const announcement = await prisma.announcement.findUnique({
      where: { id: announcementId },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        cooperative: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!announcement) {
      return NextResponse.json({ error: 'Announcement not found' }, { status: 404 });
    }

    // Check if the user has access to this announcement
    // If it's a system announcement, all users can access it
    // If it's a cooperative announcement, only members of that cooperative can access it
    if (!announcement.isSystemAnnouncement) {
      const userCooperativeIds = user.cooperatives.map(c => c.cooperativeId);
      if (!userCooperativeIds.includes(announcement.cooperativeId)) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }
    }

    return NextResponse.json(announcement);
  } catch (error) {
    console.error('Error fetching announcement:', error);
    return NextResponse.json(
      { error: 'Failed to fetch announcement' },
      { status: 500 }
    );
  }
} 