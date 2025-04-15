import { NextResponse } from 'next/server'
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        memberId: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        joinedDate: true,
        primaryContact: true,
        residentialAddress:true,
        nrcPassportNumber:true,
        kyc: {
          select: {
            status: true
          }
        }
      }
    })

    return NextResponse.json(users)
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    
    if (!body || !body.id || !body.action) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const { id, action, reason, role } = body

    switch (action) {
      case 'APPROVE':
        const updatedUser = await prisma.user.update({
          where: { id },
          data: { status: 'APPROVED' },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            status: true,
            role: true,
            joinedDate: true
          }
        })
        return NextResponse.json(updatedUser)

      case 'REJECT':
        await prisma.user.update({
          where: { id },
          data: { 
            status: 'REJECTED'
          }
        })
        return NextResponse.json({ message: 'User rejected successfully' })

      case 'BAN':
        await prisma.user.update({
          where: { id },
          data: { 
            status: 'BANNED'
          }
        })
        return NextResponse.json({ message: 'User banned successfully' })

      case 'UNBAN':
        await prisma.user.update({
          where: { id },
          data: { status: 'APPROVED' }
        })
        return NextResponse.json({ message: 'User unbanned successfully' })

      case 'ASSIGN_ROLE':
        if (!role) {
          return NextResponse.json(
            { error: 'Role is required for role assignment' },
            { status: 400 }
          )
        }
        await prisma.user.update({
          where: { id },
          data: { role: role.toUpperCase() }
        })
        return NextResponse.json({ message: 'User role updated successfully' })

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Error processing user action:', error)
    return NextResponse.json(
      { error: 'Failed to process user action' },
      { status: 500 }
    )
  }
}

