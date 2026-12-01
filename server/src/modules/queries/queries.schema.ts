
import { z } from "zod";

export const executeQuerySchema = z.object({
  datasetId: z.literal("ecommerce"),

  query: z
    .string()
    .trim()
    .min(1, "SQL query is required")
    .max(10000, "SQL query is too long"),

  limit: z
    .number()
    .int()
    .min(1)
    .max(1000)
    .default(100),
});

export type ExecuteQueryBody = z.infer<
  typeof executeQuerySchema
>;
