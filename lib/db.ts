import { PrismaClient } from '@prisma/client';

/**
 * Prisma client singleton. In dev, Next.js hot-reload would otherwise create a
 * new connection pool on every reload — we cache the client on globalThis.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
