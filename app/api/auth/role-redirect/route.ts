import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server'; // Import Clerk's auth function
import { redirect } from 'next/navigation';

import { UserRole } from "@prisma/client"
import prisma from '@/lib/prisma';

// Function to fetch user data from the database using clerkUserId
async function getUserData(clerkUserId: string) {
  const user = await prisma.user.findUnique({
    where: {
      clerkUserId,
    },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      memberId: true,
      status: true,
      role: true,
      joinedDate: true,
    },
  });
  return user;
}

export async function GET() {
  try {
    // Get the session from Clerk
    const { userId } = auth();

    // If there's no session or userId, redirect to the sign-in page
    if (!userId) {
      redirect('/sign-in');
    }

    // Fetch user data from the database using the clerkUserId
    const userData = await getUserData(userId);

    // If user data is not found, redirect to an error page
    if (!userData) {
      return NextResponse.redirect(new URL('/auth/error', process.env.NEXT_PUBLIC_APP_URL!));
    }

    // Redirect based on the user's role
    let redirectUrl = '/Dashboards/Member'; // Default redirect for members

    switch (userData.role as UserRole) {
      case "ADMIN":
        redirectUrl = '/Dashboards/Admin';
        break;
      case "GROUP_ADMIN":
        redirectUrl = '/Dashboards/Admin';
        break;
      case "CONTRIBUTION_ADMIN":
        redirectUrl = '/cooperative';
        break;
      case "LOAN_ADMIN":
        redirectUrl = '/Dashboards/Admin';
        break;
        case "KYC_ADMIN":
          redirectUrl = '/Dashboards/Admin';
          break;
      case "GROUP_MEMBER":
        redirectUrl = '/Dashboards/Member';
        break;
    }

    // Redirect to the appropriate URL
    return NextResponse.redirect(new URL(redirectUrl, process.env.NEXT_PUBLIC_APP_URL!));
  } catch (error) {
    console.error('Role redirect error:', error);
    return NextResponse.redirect(new URL('/auth/error', process.env.NEXT_PUBLIC_APP_URL!));
  }
}