import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Support pour les environnements non-SvelteKit (comme les scripts de seed)
let DATABASE_URL: string;

try {
  // Essayer d'importer $env (SvelteKit)
  const { env } = await import('$env/dynamic/private');
  DATABASE_URL = env.DATABASE_URL;
} catch {
  // Fallback vers process.env pour les scripts standalone
  DATABASE_URL = process.env.DATABASE_URL || '';
}

if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

const client = postgres(DATABASE_URL);

export const db = drizzle(client, { schema });
