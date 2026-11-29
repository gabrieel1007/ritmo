import { defineConfig } from "drizzle-kit";

import { z } from "zod";

const parsed = z.object({ DATABASE_URL: z.string().min(1) }).safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

const databaseUrl = parsed.data.DATABASE_URL;

export default defineConfig({
  schema: "./src/modules/shared/database/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});
