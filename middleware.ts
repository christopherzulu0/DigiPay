import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { UserRole } from '@prisma/client'

const protectedRoutes = {
  '/dashboards/admin': [UserRole.ADMIN],
  '/dashboards/kycapprover': [UserRole.KYC_APPROVER, UserRole.ADMIN],
  '/dashboards/loanapprover': [UserRole.LOAN_APPROVER, UserRole.ADMIN],
  '/dashboards/member': [UserRole.MEMBER, UserRole.ADMIN],
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Skip middleware for public routes
  if (path === '/api/register' || path.startsWith('/auth/')) {
    return NextResponse.next()
  }

  // Check protected routes
  if (protectedRoutes[path]) {
    const token = await getToken({ req: request })
    if (!token) {
      return NextResponse.redirect(new URL('/auth/signin', request.url))
    }

    const userRole = token.role as UserRole
    if (!protectedRoutes[path].includes(userRole)) {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/Dashboards/:path*',
    '/api/:path*',
  ]
}

