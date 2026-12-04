
import { Pool } from "pg";
import { env } from "./env.js";

export const appPool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.APP_DB_NAME,
  user: env.APP_DB_USER,
  password: env.APP_DB_PASSWORD,

  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

export const labPool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.LAB_DB_NAME,
  user: env.LAB_DB_USER,
  password: env.LAB_DB_PASSWORD,

  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  statement_timeout: 5000,
});


export const benchmarkPool = new Pool({

  host: env.DB_HOST,

  port: env.DB_PORT,

  database: env.BENCHMARK_DB_NAME,

  user: env.BENCHMARK_DB_USER,

  password: env.BENCHMARK_DB_PASSWORD,

  max: 1,

  idleTimeoutMillis: 30000,

  connectionTimeoutMillis: 5000,

  statement_timeout: 10000,

  application_name: "querylens-benchmark",

});

benchmarkPool.on("error", (error) => {

  console.error(
    "Unexpected benchmark database error:",
    error
  );

});


appPool.on("error", (error) => {
  console.error("Application database pool error:", error);
});

labPool.on("error", (error) => {
  console.error("Lab database pool error:", error);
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
