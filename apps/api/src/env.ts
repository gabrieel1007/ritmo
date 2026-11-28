import { z } from "zod";

const optionalString = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().min(1).optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.string().min(1),
  WEB_URL: z.url().default("http://localhost:5173"),
  USER_OPENAPI: z.string().min(1),
  PASSWORD_OPENAPI: z.string().min(1),
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  SMTP_USER: optionalString,
  SMTP_PASSWORD: optionalString,
  SMTP_FROM: z.string().min(1).default("Ritmo <no-reply@ritmo.app>"),
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  GOOGLE_REDIRECT_URI: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.url().optional(),
  ),
});

const requiredInProduction = ["SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD"] as const;

const productionEnvSchema = envSchema.superRefine((values, context) => {
  if (values.NODE_ENV !== "production") return;

  for (const key of requiredInProduction) {
    if (!values[key]) {
      context.addIssue({ code: "custom", path: [key], message: "Required in production" });
    }
  }
});

export const env = productionEnvSchema.parse(process.env);

export const isProduction = env.NODE_ENV === "production";
