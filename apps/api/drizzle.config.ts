import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/modules/shared/database/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
