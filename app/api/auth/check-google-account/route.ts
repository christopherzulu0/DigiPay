import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '../[...nextauth]/route'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('Checking Google account for user:', session.user.email)

    // Get the user's ID
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      console.log('User not found:', session.user.email)
      return NextResponse.json({ hasGoogleAccount: false })
    }

    // Check for Google account using raw query
    const googleAccount = await prisma.$queryRaw`
      SELECT id FROM "Account" 
      WHERE "userId" = ${user.id} 
      AND provider = 'google' 
      LIMIT 1
    `

    const hasGoogleAccount = Array.isArray(googleAccount) && googleAccount.length > 0
    console.log('Google account found:', hasGoogleAccount)
    
    return NextResponse.json({ hasGoogleAccount })
  } catch (error) {
    console.error('Error checking Google account:', error)
    return NextResponse.json({ error: 'Failed to check Google account' }, { status: 500 })
  }
} 