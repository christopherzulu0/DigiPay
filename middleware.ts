import { NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { NextRequest } from 'next/server'
import { prisma } from "@/lib/prisma"

export async function middleware(request: NextRequest) {
  const token = await getToken({ 
    req: request,
    secret: process.env.NEXTAUTH_SECRET 
  })

  const isAuthPage = request.nextUrl.pathname.startsWith('/auth')

  if (!token && !isAuthPage) {
    return NextResponse.redirect(new URL('/auth/signin', request.url))
  }

  if (token?.email) {
    // Get real-time user status from database
    const user = await prisma.user.findUnique({
      where: { email: token.email },
      select: { status: true, role: true }
    })

    // Redirect to pending-approval if status is PENDING
    if (user?.status === 'PENDING' && !request.nextUrl.pathname.startsWith('/pending-approval')) {
      return NextResponse.redirect(new URL('/pending-approval', request.url))
    }

    // Redirect to dashboard if approved user is on pending-approval page
    if (user?.status === 'APPROVED' && request.nextUrl.pathname === '/pending-approval') {
      const dashboardUrl = getDashboardUrl(user.role, request.url)
      return NextResponse.redirect(dashboardUrl)
    }

    // Handle auth page redirects for approved users
    if (isAuthPage && user?.status === 'APPROVED') {
      const dashboardUrl = getDashboardUrl(user.role, request.url)
      return NextResponse.redirect(dashboardUrl)
    }
  }

  return NextResponse.next()
}

function getDashboardUrl(role: string, baseUrl: string): URL {
  switch (role) {
    case 'ADMIN':
      return new URL('/Dashboards/Admin', baseUrl)
    case 'KYC_APPROVER':
      return new URL('/Dashboards/KycApprover', baseUrl)
    case 'LOAN_APPROVER':
      return new URL('/Dashboards/LoanApprover', baseUrl)
    case 'MEMBER':
      return new URL('/Dashboards/Member', baseUrl)
    default:
      return new URL('/', baseUrl)
  }
}

export const config = {
  matcher: ['/Dashboards/:path*', '/auth/:path*', '/pending-approval']
}

