import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { 
  prisma: PrismaClient & { 
    $connect: () => Promise<void> 
  } 
};

// Function to create a Prisma client with retry logic
function createPrismaClient() {
  const client = new PrismaClient({
    log: ['query'],
  });

  // Add retry logic to the connect method
  const originalConnect = client.$connect.bind(client);
  client.$connect = async () => {
    let retries = 5;
    let lastError;

    while (retries > 0) {
      try {
        return await originalConnect();
      } catch (error) {
        lastError = error;
        console.log(`Database connection failed. Retrying... (${retries} attempts left)`);
        // Wait for 1 second before retrying
        await new Promise(resolve => setTimeout(resolve, 1000));
        retries--;
      }
    }

    // If all retries fail, throw the last error
    console.error('Failed to connect to database after multiple attempts:', lastError);
    throw lastError;
  };

  return client;
}

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
