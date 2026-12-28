import { resolve } from 'node:path';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '@/generated/prisma/client';

// DATABASE_URL es relativa a la raíz del proyecto ("file:./data/app.db").
function resolveDatabaseUrl(): string {
  const url = process.env['DATABASE_URL'] ?? 'file:./data/app.db';
  if (!url.startsWith('file:./')) {
    return url;
  }
  return `file:${resolve(process.cwd(), url.slice('file:'.length))}`;
}

const adapter = new PrismaBetterSqlite3({ url: resolveDatabaseUrl() });

// En desarrollo Next recarga los módulos; se reutiliza la misma conexión.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
