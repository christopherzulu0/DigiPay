import boss from './pgboss';
import { Job } from 'pg-boss';

interface PaymentJobData {
  paymentId: string;
  amount: number;
}

interface NotificationJobData {
  userId: string;
  message: string;
}

// Define job handlers
export async function setupWorkers() {
  // Example worker for processing payments
  await boss.work<PaymentJobData>('process-payment', async (job: Job<PaymentJobData>[]) => {
    const { paymentId, amount } = job[0].data;
    // Process payment logic here
    console.log(`Processing payment ${paymentId} for amount ${amount}`);
  });

  // Example worker for sending notifications
  await boss.work<NotificationJobData>('send-notification', async (job: Job<NotificationJobData>[]) => {
    const { userId, message } = job[0].data;
    // Send notification logic here
    console.log(`Sending notification to user ${userId}: ${message}`);
  });
} 