import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { hash } from 'bcryptjs';

import crypto from 'crypto';
import { sendPasswordResetEmail } from '@/app/lib/email';

// Rate limiting setup
const RATE_LIMIT_DURATION = 3600000; // 1 hour in milliseconds
const MAX_REQUESTS = 3;
const resetAttempts = new Map<string, { count: number; firstAttempt: number }>();

function isRateLimited(userId: string): boolean {
  const now = Date.now();
  const userAttempts = resetAttempts.get(userId);

  if (!userAttempts) {
    resetAttempts.set(userId, { count: 1, firstAttempt: now });
    return false;
  }

  if (now - userAttempts.firstAttempt > RATE_LIMIT_DURATION) {
    resetAttempts.set(userId, { count: 1, firstAttempt: now });
    return false;
  }

  if (userAttempts.count >= MAX_REQUESTS) {
    return true;
  }

  userAttempts.count += 1;
  resetAttempts.set(userId, userAttempts);
  return false;
}

export async function POST(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const userId = params.id;

    // Check rate limiting
    if (isRateLimited(userId)) {
      return NextResponse.json(
        { error: 'Too many reset attempts. Please try again later.' },
        { status: 429 }
      );
    }

    // Verify user exists first
    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

    try {
      // Create password reset token in database
      const passwordReset = await prisma.passwordReset.create({
        data: {
          token: resetToken,
          userId: user.id,
          expiresAt,
          used: false,
        },
      });

      // Generate reset link with fallback for base URL
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const resetLink = `${baseUrl}/reset-password/${resetToken}`;

      // Send email
      try {
        const emailSent = await sendPasswordResetEmail(
          user.email,
          `${user.firstName} ${user.lastName}`,
          resetLink
        );

        if (!emailSent && process.env.NODE_ENV === 'production') {
          throw new Error('Failed to send reset email');
        }

        return NextResponse.json({
          success: true,
          message: 'Password reset instructions sent to email',
          ...(process.env.NODE_ENV === 'development' && { 
            token: resetToken,
            resetLink: resetLink 
          }),
        });
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
        // In development, continue even if email fails
        if (process.env.NODE_ENV === 'development') {
          return NextResponse.json({
            success: true,
            message: 'Development mode: Check console for reset link',
            token: resetToken,
            resetLink: resetLink
          });
        }
        throw emailError;
      }

    } catch (dbError) {
      console.error('Database error:', dbError);
      return NextResponse.json(
        { 
          error: 'Failed to create reset token',
          details: dbError instanceof Error ? dbError.message : 'Unknown database error'
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Password reset error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to initiate password reset',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 