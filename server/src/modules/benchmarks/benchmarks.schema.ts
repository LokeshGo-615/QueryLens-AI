
import { z } from "zod";

export const benchmarkSchema = z.object({

  datasetId: z.literal("ecommerce"),

  query: z
    .string()
    .trim()
    .min(1, "SQL query is required")
    .max(10000, "SQL query is too long"),

  tableName: z.enum([
    "customers",
    "products",
    "orders",
    "order_items",
    "payments",
  ]),

  columnName: z
    .string()
    .min(1)
    .max(63)
    .regex(
      /^[a-z_][a-z0-9_]*$/,
      "Invalid column name"
    ),

  iterations: z
    .number()
    .int()
    .min(3)
    .max(10)
    .default(5),

}).strict();

export type BenchmarkBody =
  z.infer<typeof benchmarkSchema>;
