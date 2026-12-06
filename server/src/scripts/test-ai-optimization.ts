
import {
  connectDatabases,
  disconnectDatabases,
} from "../config/database.js";

import {
  isAIConfigured,
} from "../config/gemini.js";

import {
  buildOptimizationContext,
} from "../modules/optimization/optimization.context.js";

import {
  generateAIOptimization,
} from "../modules/optimization/optimization.ai.js";

const main = async () => {

  try {

    if (!isAIConfigured()) {

      throw new Error(
        "GEMINI_API_KEY is not configured"
      );
    }

    await connectDatabases();

    console.log(
      "\nBuilding optimization context..."
    );

    const context =
      await buildOptimizationContext({

        datasetId: "ecommerce",

        query: `
          SELECT *
          FROM orders
          WHERE customer_id = 105;
        `,

      });

    console.log("\nContext generated");

    console.table({

      tables:
        context.schema.tables.length,

      executionTime:
        context.analysis.metrics.executionTimeMs,

      bottlenecks:
        context.analysis.bottlenecks.length,

      indexRecommendations:
        context.indexRecommendations.length,

    });

    console.log(
      "\nRequesting AI optimization..."
    );

    const startedAt =
      performance.now();

    const result =
      await generateAIOptimization(
        context
      );

    const duration =
      performance.now() - startedAt;

    console.log(
      "\nAI optimization generated successfully"
    );

    console.log(
      JSON.stringify(result, null, 2)
    );

    console.log(
      `\nAI request duration: ${duration.toFixed(2)} ms`
    );

  } catch (error) {

    console.error(
      "\nAI optimization test failed:",
      error
    );

    process.exitCode = 1;

  } finally {

    await disconnectDatabases();
  }
};

void main();
