
import { z } from "zod";

export const recommendIndexesSchema =
  z.object({

    datasetId: z.literal("ecommerce"),

    query: z
      .string()
      .trim()
      .min(1, "SQL query is required")
      .max(10000, "SQL query is too long"),

  });

export type RecommendIndexesBody =
  z.infer<typeof recommendIndexesSchema>;
