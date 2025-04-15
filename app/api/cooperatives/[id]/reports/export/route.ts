import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { format } from "date-fns"
import PDFDocument from "pdfkit"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const cooperativeId = parseInt(params.id)
    if (isNaN(cooperativeId)) {
      return NextResponse.json({ error: "Invalid cooperative ID" }, { status: 400 })
    }

    // Get date range from query parameters
    const { searchParams } = new URL(request.url)
    const fromDate = new Date(searchParams.get("from") || new Date().setMonth(new Date().getMonth() - 6))
    const toDate = new Date(searchParams.get("to") || new Date())

    // Get cooperative data
    const cooperative = await prisma.cooperative.findUnique({
      where: { id: cooperativeId },
      include: {
        members: {
          include: {
            user: true
          }
        }
      }
    })

    if (!cooperative) {
      return NextResponse.json({ error: "Cooperative not found" }, { status: 404 })
    }

    // Create PDF document
    const doc = new PDFDocument()
    const chunks: Buffer[] = []

    // Collect PDF chunks
    doc.on("data", (chunk) => chunks.push(chunk))

    // Add content to PDF
    doc
      .fontSize(20)
      .text("Cooperative Report", { align: "center" })
      .moveDown()
      .fontSize(12)
      .text(`Cooperative: ${cooperative.name}`)
      .text(`Period: ${format(fromDate, "MMMM yyyy")} - ${format(toDate, "MMMM yyyy")}`)
      .moveDown()
      .text(`Total Members: ${cooperative.members.length}`)
      .text(`Monthly Contribution: $${cooperative.monthlyContribution.toLocaleString()}`)
      .moveDown()
      .text("Member List:", { underline: true })
      .moveDown()

    // Add member list
    cooperative.members.forEach((member) => {
      doc
        .text(`${member.user.firstName} ${member.user.lastName}`)
        .text(`Email: ${member.user.email}`)
        .moveDown(0.5)
    })

    // Finalize PDF
    doc.end()

    // Wait for PDF to be generated
    await new Promise((resolve) => doc.on("end", resolve))

    // Combine chunks into a single buffer
    const pdfBuffer = Buffer.concat(chunks)

    // Return PDF with appropriate headers
    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cooperative-report-${format(new Date(), "yyyy-MM-dd")}.pdf"`,
      },
    })
  } catch (error) {
    console.error("Error generating PDF report:", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
} 