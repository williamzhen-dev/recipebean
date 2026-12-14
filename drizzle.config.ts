import process from 'node:process'
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  casing: 'snake_case',
  schema: './server/db/schema/*',
  out: './drizzle',
  dbCredentials: {
    // Never a Hyperdrive URL: the local DB, or the direct Neon URL (with
    // sslmode=require) to migrate production.
    url: process.env.DATABASE_MIGRATIONS_URL!,
  },
})
