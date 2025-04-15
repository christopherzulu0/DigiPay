import { NextResponse } from "next/server"
import { Knock } from "@knocklabs/node"

// Initialize the Knock client
const knock = new Knock(process.env.KNOCK_API_KEY || "")

export async function POST(req: Request) {
  try {
    const { recipients, subject, content } = await req.json()

    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return NextResponse.json(
        { error: "Recipients array is required" },
        { status: 400 }
      )
    }

    if (!subject || !content) {
      return NextResponse.json(
        { error: "Subject and content are required" },
        { status: 400 }
      )
    }

    // Send bulk notifications using Knock
    await knock.workflows.trigger("bulk-message", {
      recipients: recipients,
      actor: "system",
      data: {
        subject: subject,
        content: content,
        timestamp: new Date().toISOString()
      }
    })

    return NextResponse.json({
      message: `Notifications sent to ${recipients.length} recipients`
    })
  } catch (error) {
    console.error("Error sending notifications:", error)
    return NextResponse.json(
      { error: "Failed to send notifications" },
      { status: 500 }
    )
  }
} 