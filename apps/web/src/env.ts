import { z } from "zod";

const apiUrl = z.union([z.url(), z.string().regex(/^\/\S*$/)], {
  error: "Use a full URL (https://…) or a path that starts with /",
});

const envSchema = z.object({
  VITE_API_URL: z.preprocess((value) => (value === "" ? undefined : value), apiUrl.default("/api")),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  const issues = z.flattenError(parsed.error).fieldErrors;
  throw new Error(`Invalid environment variables: ${JSON.stringify(issues)}`);
}

export const env = parsed.data;
