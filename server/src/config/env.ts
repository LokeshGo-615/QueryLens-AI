
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  CLIENT_URL: z.string().url().default("http://localhost:5173"),

  DB_HOST: z.string().min(1).default("localhost"),

  DB_PORT: z.coerce.number().int().min(1).max(65535).default(5432),

  APP_DB_NAME: z.string().min(1),
  APP_DB_USER: z.string().min(1),
  APP_DB_PASSWORD: z.string().min(1),

  LAB_DB_NAME: z.string().min(1),
  LAB_DB_USER: z.string().min(1),
  LAB_DB_PASSWORD: z.string().min(1),

  BENCHMARK_DB_NAME: z.string().min(1),

BENCHMARK_DB_USER: z.string().min(1),

BENCHMARK_DB_PASSWORD: z.string().min(1),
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
