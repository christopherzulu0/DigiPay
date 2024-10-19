import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new issue
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const issue = await prisma.issue.create({
      data: {
        userId: body.userId,
        issueType: body.issueType,
        description: body.description,
        issueDate: new Date(),
      },
    });
    return NextResponse.json(issue);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating issue' }, { status: 500 });
  }
}

// READ: Get all issues
export async function GET() {
  try {
    const issues = await prisma.issue.findMany({
      include: { user: true },
    });
    return NextResponse.json(issues);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching issues' }, { status: 500 });
  }
}