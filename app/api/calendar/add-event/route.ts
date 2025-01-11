import { NextResponse } from 'next/server'
import { google } from 'googleapis'
import { prisma } from '@/lib/prisma'
import {getCurrentUser} from '@/lib/auth'
import {auth} from "@clerk/nextjs/server";

export async function POST(req: Request) {
  try {
    //Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }



    c
    const { summary, description, start, end, reminders } = await req.json()

    let user = await prisma.user.findUnique({
      where: {
        clerkUserId: session?.userId,
      },
      select: {
        id: true,
        role: true,
        email:true,
        accounts: {
          where: {
            provider: 'google',
          },
          select: {
            id: true,
            provider: true,
            providerAccountId: true,
          },
        },
      },
    });



    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }


    if (!user || !user.accounts || user.accounts.length === 0) {
      console.error('No Google account found for user:',  user?.email)
      return NextResponse.json({ error: 'No Google account linked. Please sign in with Google.' }, { status: 401 })
    }

    const googleAccount = user.accounts[0]

    // Configure OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      `${process.env.NEXTAUTH_URL}/api/auth/callback/google`
    )

    // Set credentials
    oauth2Client.setCredentials({
      access_token: googleAccount.access_token || undefined,
      refresh_token: googleAccount.refresh_token || undefined,
      expiry_date: googleAccount.expires_at ? googleAccount.expires_at * 1000 : undefined
    })

    // Always refresh the token before making the calendar request
    try {
      console.log('Attempting to refresh token')
      const { credentials } = await oauth2Client.refreshAccessToken()
      
      // Update the account with new tokens
      await prisma.account.update({
        where: { id: googleAccount.id },
        data: {
          access_token: credentials.access_token,
          expires_at: credentials.expiry_date ? Math.floor(credentials.expiry_date / 1000) : null,
          refresh_token: credentials.refresh_token || googleAccount.refresh_token,
          scope: credentials.scope
        }
      })

      oauth2Client.setCredentials(credentials)
      console.log('Token refreshed successfully')
    } catch (refreshError) {
      console.error('Failed to refresh token:', refreshError)
      return NextResponse.json({ 
        error: 'Failed to refresh access token. Please sign in with Google again.',
        details: refreshError instanceof Error ? refreshError.message : 'Unknown error'
      }, { status: 401 })
    }

    // Create calendar event
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client })
    
    console.log('Creating calendar event with data:', { summary, description, start, end, reminders })
    
    try {
      const eventData = {
        summary: summary,
        description: description,
        start: {
          date: start.date,
          timeZone: start.timeZone || 'UTC'
        },
        end: {
          date: end.date,
          timeZone: end.timeZone || 'UTC'
        },
        reminders: {
          useDefault: false,
          overrides: reminders.overrides
        }
      }

      console.log('Event data being sent:', eventData)

      const response = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: eventData
      })

      console.log('Calendar event created successfully:', response.data.id)
      return NextResponse.json({ 
        eventId: response.data.id,
        success: true,
        message: 'Calendar event created successfully'
      })
    } catch (calendarError: any) {
      console.error('Error creating calendar event:', calendarError)
      console.error('Error details:', calendarError.errors)
      
      // Check for specific error types
      if (calendarError.code === 403) {
        return NextResponse.json({ 
          error: 'Calendar access denied. Please check your Google Calendar permissions.',
          details: calendarError.message,
          code: calendarError.code,
          errors: calendarError.errors
        }, { status: 403 })
      }
      
      if (calendarError.code === 401) {
        return NextResponse.json({ 
          error: 'Authentication failed. Please sign in with Google again.',
          details: calendarError.message,
          code: calendarError.code,
          errors: calendarError.errors
        }, { status: 401 })
      }

      return NextResponse.json({ 
        error: 'Failed to create calendar event',
        details: calendarError.message,
        code: calendarError.code || 500,
        errors: calendarError.errors
      }, { status: calendarError.code || 500 })
    }
  } catch (error: any) {
    console.error('Error in calendar event creation:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error.message
    }, { status: 500 })
  }
}

