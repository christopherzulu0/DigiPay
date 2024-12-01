import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { UserRole } from '@prisma/client'

// List of public routes that should not require authentication
const publicRoutes = [
  '/api/auth',
  '/auth/signin',
  '/auth/signup',
  '/auth/error',
  '/favicon.ico'
]

const protectedRoutes = {
  '/Dashboards/Admin': [UserRole.ADMIN],
  '/Dashboards/kycApprover': [UserRole.KYC_APPROVER, UserRole.ADMIN],
  '/Dashboards/LoanApprover': [UserRole.LOAN_APPROVER, UserRole.ADMIN],
  '/Dashboards/Member': [UserRole.MEMBER, UserRole.ADMIN],
}

const roleDashboards = {
  [UserRole.ADMIN]: '/Dashboards/Admin',
  [UserRole.KYC_APPROVER]: '/Dashboards/KycApprover',
  [UserRole.LOAN_APPROVER]: '/Dashboards/LoanApprover',
  [UserRole.MEMBER]: '/Dashboards/Member',
  [UserRole.CONTRIBUTION_APPROVER]: '/Dashboards/Admin',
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