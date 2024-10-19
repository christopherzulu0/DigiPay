import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// READ: Get a single issue by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const issue = await prisma.issue.findUnique({
      where: { id: parseInt(params.id) },
      include: { user: true },
    });
    if (!issue) {
      return NextResponse.json({ error: 'Issue not found' }, { status: 404 });
    }
    return NextResponse.json(issue);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching issue' }, { status: 500 });
  }
}

// UPDATE: Update an issue by ID
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updatedIssue = await prisma.issue.update({
      where: { id: parseInt(params.id) },
      data: {
        issueType: body.issueType,
        description: body.description,
      },
    });
    return NextResponse.json(updatedIssue);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating issue' }, { status: 500 });
  }
}

// DELETE: Delete an issue by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.issue.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Issue deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting issue' }, { status: 500 });
  }
}