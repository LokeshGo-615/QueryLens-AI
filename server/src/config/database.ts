
import { Pool } from "pg";
import { env } from "./env.js";

const commonConfig = {
  host: env.DB_HOST,
  port: env.DB_PORT,

  ssl: env.DB_SSL
    ? { rejectUnauthorized: true }
    : false,

  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,

  keepAlive: true,
};

export const appPool = new Pool({
  ...commonConfig,

  database: env.APP_DB_NAME,
  user: env.APP_DB_USER,
  password: env.APP_DB_PASSWORD,

  max: 5,

  application_name: "querylens-app",
});

export const labPool = new Pool({
  ...commonConfig,

  database: env.LAB_DB_NAME,
  user: env.LAB_DB_USER,
  password: env.LAB_DB_PASSWORD,

  max: 5,

  statement_timeout: 5000,

  application_name: "querylens-lab",
});

export const benchmarkPool = new Pool({
  ...commonConfig,

  database: env.BENCHMARK_DB_NAME,
  user: env.BENCHMARK_DB_USER,
  password: env.BENCHMARK_DB_PASSWORD,

  max: 1,

  statement_timeout: 10000,

  application_name: "querylens-benchmark",
});

appPool.on("error", (error) => {
  console.error(
    "Application database pool error:",
    error
  );
});

labPool.on("error", (error) => {
  console.error(
    "Lab database pool error:",
    error
  );
});

benchmarkPool.on("error", (error) => {
  console.error(
    "Benchmark database pool error:",
    error
  );
});

export const connectDatabases =
  async (): Promise<void> => {

    await appPool.query("SELECT 1");

    console.log(
      "Application database connected"
    );

    await labPool.query("SELECT 1");

    console.log(
      "Lab database connected"
    );

    await benchmarkPool.query("SELECT 1");

    console.log(
      "Benchmark database connected"
    );
  };

export const disconnectDatabases =
  async (): Promise<void> => {

    await Promise.all([
      appPool.end(),
      labPool.end(),
      benchmarkPool.end(),
    ]);

    console.log(
      "All database connections closed"
    );
  };
