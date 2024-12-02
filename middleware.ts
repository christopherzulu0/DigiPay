import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { UserRole } from '@prisma/client'

const protectedRoutes = {
  '/Dashboards': [UserRole.MEMBER, UserRole.ADMIN, UserRole.KYC_APPROVER, UserRole.LOAN_APPROVER],
  '/Dashboards/Admin': [UserRole.ADMIN],
  '/Dashboards/Kycapprover': [UserRole.KYC_APPROVER, UserRole.ADMIN],
  '/Dashboards/LoanApprover': [UserRole.LOAN_APPROVER, UserRole.ADMIN],
  '/Dashboards/Member': [UserRole.MEMBER, UserRole.ADMIN],
}

const roleDashboards = {
  [UserRole.ADMIN]: '/Dashboards/Admin',
  [UserRole.KYC_APPROVER]: '/Dashboards/KycApprover',
  [UserRole.LOAN_APPROVER]: '/Dashboards/LoanApprover',
  [UserRole.MEMBER]: '/Dashboards/Member',
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname.toLowerCase()
  console.log('Middleware called for path:', path)

  // Skip middleware for public routes
  if (path === '/api/register' || path.startsWith('/auth/')) {
    console.log('Skipping middleware for public route')
    return NextResponse.next()
  }

  // Check protected routes
  if (path.startsWith('/Dashboards')) {
    const token = await getToken({ req: request })
    console.log('Token:', JSON.stringify(token, null, 2))

    if (!token) {
      console.log('No token found, redirecting to signin')
      return NextResponse.redirect(new URL('/auth/signin', request.url))
    }

    const userRole = token.role as UserRole
    console.log('User role:', userRole)

    // If accessing /dashboards directly, redirect to role-specific dashboard
    if (path === '/Dashboards' || path === '/Dashboards/') {
      const dashboardPath = roleDashboards[userRole]
      console.log('Redirecting to role-specific dashboard:', dashboardPath)
      return NextResponse.redirect(new URL(dashboardPath, request.url))
    }

    // Check if the user has access to the specific dashboard
    const routeRoles = Object.entries(protectedRoutes).find(([route]) => path.startsWith(route.toLowerCase()))?.[1]

    if (!routeRoles || !routeRoles.includes(userRole)) {
      console.log('User does not have access to this dashboard, redirecting to unauthorized')
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }

    console.log('User authorized, proceeding to dashboard')
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/Dashboards/:path*',
    '/api/:path*',
  ]
}

