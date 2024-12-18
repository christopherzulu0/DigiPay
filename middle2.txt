import { NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request })
  const isAuthPage = request.nextUrl.pathname.startsWith('/auth')

  if (!token && !isAuthPage) {
    return NextResponse.redirect(new URL('/auth/signin', request.url))
  }

  if (token) {
    // Allow access to all dashboard routes regardless of role
    if (request.nextUrl.pathname.startsWith('/Dashboards')) {
      return NextResponse.next()
    }

    // Redirect to appropriate dashboard based on role if on auth pages
    if (isAuthPage) {
      switch (token.role) {
        case 'ADMIN':
          return NextResponse.redirect(new URL('/Dashboards/Admin', request.url))
        case 'KYC_APPROVER':
          return NextResponse.redirect(new URL('/Dashboards/KycApprover', request.url))
        case 'LOAN_APPROVER':
          return NextResponse.redirect(new URL('/Dashboards/LoanApprover', request.url))
        case 'MEMBER':
          return NextResponse.redirect(new URL('/Dashboards/Member', request.url))
        default:
          return NextResponse.redirect(new URL('/', request.url))
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/Dashboards/:path*', '/auth/:path*'],
}

