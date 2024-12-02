import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { UserRole } from '@prisma/client'

// Fallback for UserRole if undefined
const safeUserRole = UserRole || { ADMIN: 'ADMIN', KYC_APPROVER: 'KYC_APPROVER', LOAN_APPROVER: 'LOAN_APPROVER', MEMBER: 'MEMBER' };

// List of public routes that should not require authentication
const publicRoutes = [
  '/api/auth',
  '/auth/signin',
  '/auth/signup',
  '/auth/error',
  '/favicon.ico'
]

const protectedRoutes = {
  '/Dashboards/Admin': [safeUserRole.ADMIN],
  '/Dashboards/kycApprover': [safeUserRole.KYC_APPROVER, safeUserRole.ADMIN],
  '/Dashboards/LoanApprover': [safeUserRole.LOAN_APPROVER, safeUserRole.ADMIN],
  '/Dashboards/Member': [safeUserRole.MEMBER, safeUserRole.ADMIN],
}

const roleDashboards = {
  [safeUserRole.ADMIN]: '/Dashboards/Admin',
  [safeUserRole.KYC_APPROVER]: '/Dashboards/KycApprover',
  [safeUserRole.LOAN_APPROVER]: '/Dashboards/LoanApprover',
  [safeUserRole.MEMBER]: '/Dashboards/Member',
  [safeUserRole.CONTRIBUTION_APPROVER]: '/Dashboards/Admin',
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Skip middleware for uploadthing routes
  if (path.startsWith('/api/uploadthing')) {
    return NextResponse.next();
  }

  // Skip middleware for explicitly public routes
  if (publicRoutes.some(route => path.startsWith(route))) {
    return NextResponse.next()
  }

  const token = await getToken({ 
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    secureCookie: process.env.NODE_ENV === 'production'
  })

  console.log('Detailed Path:', path)
  console.log('Detailed Token:', token)

  // If no token and not a public route, redirect to sign in
  if (!token && !path.startsWith('/auth/')) {
    const signInUrl = new URL('/auth/signin', request.url)
    signInUrl.searchParams.set('callbackUrl', request.url)
    return NextResponse.redirect(signInUrl)
  }

  // If token exists, handle role-based routing
  if (token) {
    const userRole = token.role as UserRole

    // If user is trying to access the Dashboards route
    if (path === '/Dashboards' || path === '/Dashboards/') {
      const dashboardPath = roleDashboards[userRole]
      return NextResponse.redirect(new URL(dashboardPath, request.url))
    }

    // Check protected routes
    if (protectedRoutes[path]) {
      if (!protectedRoutes[path].includes(userRole)) {
        return NextResponse.redirect(new URL('/unauthorized', request.url))
      }
    }
  }

  // Handle OPTIONS requests for uploadthing
  if (request.nextUrl.pathname.startsWith('/api/uploadthing')) {
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-CSRF-Token',
          'Access-Control-Max-Age': '86400',
        },
      });
    }
    return NextResponse.next({
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/api/uploadthing/:path*',
    '/((?!api/auth|_next/static|_next/image|favicon.ico).*)',
  ]
}