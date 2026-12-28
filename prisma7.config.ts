import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'prisma/config';

// Prisma no lee .env por su cuenta. Lo cargamos para usar las mismas variables que la app.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

// DATABASE_URL es relativa a la raíz del proyecto ("file:./data/app.db").
// La base de cada restaurante vive en data/app.db.
function resolveDatabaseUrl(): string {
  const url = process.env['DATABASE_URL'] ?? 'file:./data/app.db';
  if (!url.startsWith('file:./')) {
    return url;
  }
  return `file:${resolve(process.cwd(), url.slice('file:'.length))}`;
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: resolveDatabaseUrl(),
  },
});
