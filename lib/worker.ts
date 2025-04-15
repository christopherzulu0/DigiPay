import { config } from 'dotenv';
import { startPGBoss } from './pgboss';
import { setupWorkers } from './workers';

// Load environment variables
config();

async function startWorker() {
  try {
    const boss = await startPGBoss();
    await setupWorkers();
    console.log('Worker started successfully');
  } catch (error) {
    console.error('Failed to start worker:', error);
    process.exit(1);
  }
}

startWorker(); 