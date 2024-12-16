import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { UserRole } from '@prisma/client'

// Define protected routes and their allowed roles
const protectedRoutes = {
  '/Dashboards/Admin': [UserRole.ADMIN],
  '/Dashboards/kycApprover': [UserRole.KYC_APPROVER, UserRole.ADMIN],
  '/Dashboards/LoanApprover': [UserRole.LOAN_APPROVER, UserRole.ADMIN],
  '/Dashboards/Member': [UserRole.MEMBER, UserRole.ADMIN],
}

// Public routes that should always be accessible
const publicRoutes = [
  '/auth/signin',
  '/auth/signup',
  '/auth/error',
  '/api/register',
  '/api/auth/signin',
  '/api/auth/signout',
  '/api/auth/session',
  '/api/auth/csrf',
  '/api/auth/callback',
  '/api/auth/providers',
  '/_next',
  '/favicon.ico',
]

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Allow public routes and static files
  if (publicRoutes.some(route => path.startsWith(route))) {
    return NextResponse.next()
  }

  // Get the token
  const token = await getToken({ 
    req: request,
    secret: process.env.NEXTAUTH_SECRET 
  })

  // Handle root path
  if (path === '/') {
    if (!token) {
      return NextResponse.redirect(new URL('/auth/signin', request.url))
    }
    
    const userRole = token.role as UserRole
    const dashboardPath = getDashboardPath(userRole)
    return NextResponse.redirect(new URL(dashboardPath, request.url))
  }

  // If no token and trying to access protected route, redirect to signin
  if (!token) {
    if (path.startsWith('/Dashboards') || path.startsWith('/api')) {
      const callbackUrl = encodeURIComponent(request.nextUrl.pathname)
      return NextResponse.redirect(new URL(`/auth/signin?callbackUrl=${callbackUrl}`, request.url))
    }
    return NextResponse.next()
  }

  // Check protected routes and their nested paths
  const userRole = token.role as UserRole
  for (const [route, allowedRoles] of Object.entries(protectedRoutes)) {
    if (path.startsWith(route) && !allowedRoles.includes(userRole)) {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }
  }

  // If authenticated but on auth pages, redirect to appropriate dashboard
  if (path.startsWith('/auth/')) {
    const dashboardPath = getDashboardPath(userRole)
    return NextResponse.redirect(new URL(dashboardPath, request.url))
  }

  return NextResponse.next()
}

function getDashboardPath(role: UserRole): string {
  switch (role) {
    case UserRole.ADMIN:
      return '/Dashboards/Admin'
    case UserRole.KYC_APPROVER:
      return '/Dashboards/kycApprover'
    case UserRole.LOAN_APPROVER:
      return '/Dashboards/LoanApprover'
    case UserRole.MEMBER:
      return '/Dashboards/Member'
    default:
      return '/unauthorized'
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ]
}