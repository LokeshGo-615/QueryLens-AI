
import { z } from "zod";

export const analyzeQuerySchema = z.object({
  datasetId: z.literal("ecommerce"),

  query: z
    .string()
    .trim()
    .min(1, "SQL query is required")
    .max(10000, "SQL query is too long"),
});

export type AnalyzeQueryBody = z.infer<
  typeof analyzeQuerySchema
>;
