
import { z } from "zod";

export const optimizeQuerySchema = z.object({

  datasetId: z.literal("ecommerce"),

  query: z.string()
    .trim()
    .min(1, "SQL query is required")
    .max(10000, "SQL query is too long"),

}).strict();

export const optimizationSuggestionSchema =
  z.object({

    title: z.string()
      .min(1)
      .max(200),

    category: z.enum([
      "indexing",
      "query_rewrite",
      "filtering",
      "join_optimization",
      "aggregation",
      "sorting",
      "projection",
      "general",
    ]),

    priority: z.enum([
      "low",
      "medium",
      "high",
    ]),

    explanation: z.string()
      .min(1)
      .max(2000),

    recommendation: z.string()
      .min(1)
      .max(2000),

    expectedImpact: z.string()
      .min(1)
      .max(1000),

    tradeOffs: z.array(
      z.string().max(500)
    ).max(5),

  }).strict();

export const aiOptimizationOutputSchema =
  z.object({

    summary: z.string()
      .min(1)
      .max(3000),

    optimizedQuery: z.string()
      .min(1)
      .max(10000)
      .nullable(),

    rewriteExplanation: z.string()
      .max(3000)
      .nullable(),

    suggestions: z.array(
      optimizationSuggestionSchema
    ).max(8),

    warnings: z.array(
      z.string().max(1000)
    ).max(8),

    requiresVerification: z.boolean(),

  }).strict().superRefine((data, ctx) => {

    if (
      data.optimizedQuery !== null &&
      !data.requiresVerification
    ) {

      ctx.addIssue({

        code: "custom",

        path: ["requiresVerification"],

        message:
          "Generated SQL requires verification",

      });
    }

    if (
      data.optimizedQuery !== null &&
      !data.rewriteExplanation?.trim()
    ) {

      ctx.addIssue({

        code: "custom",

        path: ["rewriteExplanation"],

        message:
          "A rewritten query requires an explanation",

      });
    }
  });

export type AIOptimizationResponse =
  z.infer<typeof aiOptimizationOutputSchema>;



export const verifyOptimizationSchema = z
  .object({

    datasetId: z.literal("ecommerce"),

    originalQuery: z
      .string()
      .trim()
      .min(1)
      .max(10000),

    optimizedQuery: z
      .string()
      .trim()
      .min(1)
      .max(10000),

    iterations: z
      .number()
      .int()
      .min(3)
      .max(10)
      .default(5),

  })
  .strict();

