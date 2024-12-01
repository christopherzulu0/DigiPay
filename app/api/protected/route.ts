
import { getSession } from "@/app/lib/auth/session"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await getSession()
  
  if (!session) {
    return new NextResponse(
      JSON.stringify({ error: "Unauthorized" }),
      { status: 401 }
    )
  }

  // Check role-based access
  if (!["ADMIN"].includes(session.user.role)) {
    return new NextResponse(
      JSON.stringify({ error: "Forbidden" }),
      { status: 403 }
    )
  }

  // Your protected API logic here
  return NextResponse.json({ message: "Protected data" })
} 