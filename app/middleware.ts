import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { UserRole } from '@prisma/client'

// Define protected routes and their allowed roles
const protectedRoutes = {
  '/Dashboards/Admin': [UserRole.ADMIN],
  '/Dashboards/KycApprover': [UserRole.KYC_APPROVER, UserRole.ADMIN],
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
  '/api/users',
  '/_next',
  '/favicon.ico',
  '/pending-approval',
]

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  console.log('Middleware processing path:', path)

  // Allow public routes and static files
  if (publicRoutes.some(route => path.toLowerCase().startsWith(route.toLowerCase()))) {
    console.log('Public route access:', path)
    return NextResponse.next()
  }

  // Get the token
  const token = await getToken({ 
    req: request,
    secret: process.env.NEXTAUTH_SECRET 
  })
  
  console.log('Token data:', token)

  // If no token, redirect to signin
  if (!token) {
    console.log('No token found, redirecting to signin')
    if (path.startsWith('/Dashboards') || path.startsWith('/api')) {
      const callbackUrl = encodeURIComponent(request.nextUrl.pathname)
      return NextResponse.redirect(new URL(`/auth/signin?callbackUrl=${callbackUrl}`, request.url))
    }
    return NextResponse.next()
  }

  // Handle root path
  if (path === '/') {
    console.log('Handling root path for user:', token.email)
    
    // Check user status
    if (token.status === 'PENDING') {
      console.log('User status pending, redirecting to pending-approval')
      return NextResponse.redirect(new URL('/pending-approval', request.url))
    }

    const userRole = token.role as UserRole
    const dashboardPath = getDashboardPath(userRole)
    console.log('Redirecting to dashboard:', dashboardPath)
    return NextResponse.redirect(new URL(dashboardPath, request.url))
  }

  // Check user status for dashboard access
  if (path.startsWith('/Dashboards') && token.status === 'PENDING') {
    console.log('Pending user attempting dashboard access, redirecting to pending-approval')
    return NextResponse.redirect(new URL('/pending-approval', request.url))
  }

  // Check protected routes and their nested paths
  const userRole = token.role as UserRole
  console.log('Checking route access for role:', userRole)
  
  // Allow access to the user's own dashboard
  const userDashboard = getDashboardPath(userRole)
  if (path.startsWith(userDashboard)) {
    return NextResponse.next()
  }

  // Check other protected routes
  for (const [route, allowedRoles] of Object.entries(protectedRoutes)) {
    if (path.startsWith(route) && !allowedRoles.includes(userRole)) {
      console.log('Unauthorized access attempt:', { path, userRole, allowedRoles })
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }
  }

  // If authenticated but on auth pages, redirect to appropriate dashboard
  if (path.toLowerCase().startsWith('/auth/')) {
    console.log('Authenticated user on auth page, redirecting to dashboard')
    if (token.status === 'PENDING') {
      return NextResponse.redirect(new URL('/pending-approval', request.url))
    }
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
      return '/Dashboards/KycApprover'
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