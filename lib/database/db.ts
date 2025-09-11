import { PrismaClient } from '@prisma/client';

declare global {
  var prisma: PrismaClient | undefined;
}

export const db = globalThis.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = db;
}

// Mock pool for compatibility with existing code
export const pool = {
  query: async (query: string, params?: any[]) => {
    // This is a mock implementation
    // You should replace this with actual database queries using Prisma
    console.warn('Using mock pool.query - replace with Prisma queries');
    return { rows: [] };
  }
};

export default db;