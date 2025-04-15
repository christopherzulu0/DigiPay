import boss from './pgboss';

export async function schedulePayment(paymentId: string, amount: number) {
  await boss.send('process-payment', { paymentId, amount });
}

export async function scheduleNotification(userId: string, message: string) {
  await boss.send('send-notification', { userId, message });
}

export async function scheduleRecurringJob(name: string, data: any, cron: string) {
  await boss.schedule(name, cron, data);
} 