
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  CLIENT_URL: z.string()
    .url()
    .default("http://localhost:5173"),

  DB_HOST: z.string()
    .min(1)
    .default("localhost"),

  DB_PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5432),

  DB_SSL: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

  APP_DB_NAME: z.string().min(1),
  APP_DB_USER: z.string().min(1),
  APP_DB_PASSWORD: z.string().min(1),

  LAB_DB_NAME: z.string().min(1),
  LAB_DB_USER: z.string().min(1),
  LAB_DB_PASSWORD: z.string().min(1),

  BENCHMARK_DB_NAME: z.string().min(1),
  BENCHMARK_DB_USER: z.string().min(1),
  BENCHMARK_DB_PASSWORD: z.string().min(1),

  GEMINI_API_KEY: z.string().min(1).optional(),

  GEMINI_MODEL: z.string()
    .min(1)
    .default("gemini-2.5-flash"),

  AI_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(5000)
    .max(120000)
    .default(60000),

  JWT_ACCESS_SECRET: z.string().min(64),

  JWT_ACCESS_EXPIRY_MINUTES: z.coerce
    .number()
    .int()
    .min(5)
    .max(60)
    .default(15),

  REFRESH_TOKEN_EXPIRY_DAYS: z.coerce
    .number()
    .int()
    .min(1)
    .max(30)
    .default(7),

  COOKIE_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

  COOKIE_SAME_SITE: z
    .enum(["strict", "lax", "none"])
    .default("lax"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid environment variables:",
    parsedEnv.error.flatten().fieldErrors
  );

  process.exit(1);
}

export const env = parsedEnv.data;

if (
  env.NODE_ENV === "production" &&
  !env.COOKIE_SECURE
) {
  throw new Error(
    "Secure cookies are required in production"
  );
}

if (
  env.NODE_ENV === "production" &&
  !env.DB_SSL
) {
  throw new Error(
    "Database SSL is required in production"
  );
}

if (
  env.COOKIE_SAME_SITE === "none" &&
  !env.COOKIE_SECURE
) {
  throw new Error(
    "SameSite=None requires secure cookies"
  );
}
