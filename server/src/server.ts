
import app from "./app.js";
import { env } from "./config/env.js";

import {
  connectDatabases,
  disconnectDatabases,
} from "./config/database.js";

const startServer = async (): Promise<void> => {
  try {
    await connectDatabases();

    const server = app.listen(env.PORT, "0.0.0.0", () => {
      console.log("-----------------------------------");
      console.log("QueryLens API Server");
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Server: http://localhost:${env.PORT}`);
      console.log("-----------------------------------");
    });

    let isShuttingDown = false;

    const shutdown = (signal: string) => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log(`${signal} received. Shutting down...`);

      const timer = setTimeout(() => {
        console.error("Forced shutdown");
        process.exit(1);
      }, 10000);

      timer.unref();

      server.close(async () => {
        try {
          await disconnectDatabases();

          clearTimeout(timer);

          console.log("Graceful shutdown completed");

          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error);

          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

  } catch (error) {
    console.error("Failed to start QueryLens:", error);

    await disconnectDatabases().catch(console.error);

    process.exit(1);
  }
};

void startServer();
