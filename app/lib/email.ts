import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendPasswordResetEmail(
  email: string,
  name: string,
  resetLink: string
) {
  try {
    // For development, still log the email details
    console.log('Sending password reset email:', {
      to: email,
      name,
      resetLink,
    });

    // Actually send the email
    await resend.emails.send({
      from: 'DigiPay christopherzulu480@gmail.com', // Update this with your verified domain
      to: email,
      subject: 'Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Hello ${name},</h2>
          <p>You have requested to reset your password.</p>
          <p>Click the button below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" 
               style="background-color: #4F46E5; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p>This link will expire in 1 hour for security reasons.</p>
          <p>If you didn't request this password reset, please ignore this email or contact support if you have concerns.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eaeaea;" />
          <p style="color: #666; font-size: 12px;">
            If the button above doesn't work, copy and paste this link into your browser:
            <br />
            ${resetLink}
          </p>
        </div>
      `,
    });

    return true;
  } catch (error) {
    console.error('Failed to send reset email:', error);
    // In production, you might want to handle this differently
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Failed to send reset email');
    }
    return false;
  }
} 