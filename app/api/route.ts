import { startPGBoss } from '@/lib/pgboss';
import { setupWorkers } from '@/lib/workers';

let boss;

async function initializePGBoss() {
  try {
    boss = await startPGBoss();
    await setupWorkers();
    console.log('pg-boss initialized successfully');
  } catch (error) {
    console.error('Failed to initialize pg-boss:', error);
  }
}

initializePGBoss();

// Export the boss instance for use in other files
export { boss }; 