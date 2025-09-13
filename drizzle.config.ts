import type { Config } from 'drizzle-kit';

export default {
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  driver: 'bun-sqlite',
  dbCredentials: {
    url: './podbox.db',
  },
  verbose: true,
  strict: true,
} satisfies Config;
