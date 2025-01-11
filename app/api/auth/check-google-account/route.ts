import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {auth} from "@clerk/nextjs/server";


export async function GET() {
  try {
    // Get the session using Clerk's auth function
    const session = await auth();

    // Check if the user is authenticated
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the user from the database using the clerkUserId
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
        nrcPassportImage: true,

      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }


    // Check for Google account using raw query
    const googleAccount = await prisma.$queryRaw`
      SELECT id FROM "Account" 
      WHERE "userId" = ${user.id} 
      AND provider = 'google' 
      LIMIT 1
    `

    const hasGoogleAccount = Array.isArray(googleAccount) && googleAccount.length > 0
    console.log('Google account found:', hasGoogleAccount)
    
    return NextResponse.json({ hasGoogleAccount })
  } catch (error) {
    console.error('Error checking Google account:', error)
    return NextResponse.json({ error: 'Failed to check Google account' }, { status: 500 })
  }
} 