import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import prisma from '@/lib/prisma'

export async function GET() {
    try {
        //Get session
        const session = await auth();

        if (!session || session.userId === null) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: {
                clerkUserId: session?.userId
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                primaryContact: true,
                residentialAddress: true,
                nrcFrontImage:true,
                nrcBackImage:true,
                nrcPdfDocument: true,
<<<<<<< HEAD
                role:true,
=======
>>>>>>> 373e192686bbd822c493b7e07ed9089a4db422b7
                // avatar: true,
                dob: true,
                gender: true,
                nrcPassportNumber: true,
            }
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        return NextResponse.json(user)
    } catch (error) {
        console.error('Error fetching user profile:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function PUT(request: Request) {
    try {
        //Get session
        const session = await auth();

        if (!session || session.userId === null) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json()

        const updatedUser = await prisma.user.update({
            where: {
                clerkUserId: session?.userId
            },
            data: {
                firstName: body.firstName,
                lastName: body.lastName,
                email: body.email,
                primaryContact: body.primaryContact,
                residentialAddress: body.residentialAddress,
                dob: body.dob,
            }
        })

        return NextResponse.json(updatedUser)
    } catch (error) {
        console.error('Error updating user profile:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

