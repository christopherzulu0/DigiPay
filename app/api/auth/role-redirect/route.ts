import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../[...nextauth]/route'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.redirect(new URL('/auth/signin', process.env.NEXTAUTH_URL!))
    }

    // Redirect based on user role
    let redirectUrl = '/Dashboards/Member' // default redirect
    
    switch (session.user.role) {
      case 'ADMIN':
        redirectUrl = '/Dashboards/Admin'
        break
      case 'KYC_APPROVER':
        redirectUrl = '/Dashboards/KycApprover'
        break
      case 'LOAN_APPROVER':
        redirectUrl = '/Dashboards/LoanApprover'
        break
      case 'MEMBER':
        redirectUrl = '/Dashboards/Member'
        break
    }

    return NextResponse.redirect(new URL(redirectUrl, process.env.NEXTAUTH_URL!))
  } catch (error) {
    console.error('Role redirect error:', error)
    return NextResponse.redirect(new URL('/auth/error', process.env.NEXTAUTH_URL!))
  }
} 