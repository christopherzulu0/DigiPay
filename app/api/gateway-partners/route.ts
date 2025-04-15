import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

// GET /api/gateway-partners - Get all gateway partners
export async function GET() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const partners = await prisma.gatewayPartner.findMany({
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json(partners)
  } catch (error) {
    console.error('Error fetching gateway partners:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}

// POST /api/gateway-partners - Create a new gateway partner
export async function POST(request: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const body = await request.json()
    
    // Validate required fields
    if (!body.name || !body.rate) {
      return new NextResponse('Name and rate are required', { status: 400 })
    }

    // Create the new partner
    const newPartner = await prisma.gatewayPartner.create({
      data: {
        name: body.name,
        agreementType: body.agreementType || 'Percentage',
        rate: body.rate,
        status: body.isActive ? 'Active' : 'Inactive',
        description: body.description || '',
        contactEmail: body.contactEmail || '',
        contactPhone: body.contactPhone || '',
        website: body.website || '',
        apiKey: body.apiKey || '',
        secretKey: body.secretKey || '',
        transactionVolume: 0,
        calculatedCommission: 0,
        // Ensure userId is a string
        createdBy: String(userId),
        updatedBy: String(userId)
      }
    })

    return NextResponse.json(newPartner, { status: 201 })
  } catch (error) {
    console.error('Error creating gateway partner:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}

// PUT /api/gateway-partners/:id - Update a gateway partner
export async function PUT(request: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const body = await request.json()
    const { id } = body
    
    if (!id) {
      return new NextResponse('Partner ID is required', { status: 400 })
    }

    // Update the partner
    const updatedPartner = await prisma.gatewayPartner.update({
      where: { id },
      data: {
        name: body.name,
        agreementType: body.agreementType,
        rate: body.rate,
        status: body.isActive ? 'Active' : 'Inactive',
        description: body.description,
        contactEmail: body.contactEmail,
        contactPhone: body.contactPhone,
        website: body.website,
        apiKey: body.apiKey,
        secretKey: body.secretKey,
        updatedBy: userId
      }
    })

    return NextResponse.json(updatedPartner)
  } catch (error) {
    console.error('Error updating gateway partner:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}

// DELETE /api/gateway-partners/:id - Delete a gateway partner
export async function DELETE(request: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return new NextResponse('Partner ID is required', { status: 400 })
    }

    // Delete the partner
    await prisma.gatewayPartner.delete({
      where: { id }
    })

    return new NextResponse(null, { status: 204 })
  } catch (error) {
    console.error('Error deleting gateway partner:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
} 