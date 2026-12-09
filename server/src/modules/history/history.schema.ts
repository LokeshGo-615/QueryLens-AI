import { z } from "zod";

export const historyFiltersSchema = z.object({
    page: z.coerce.number()
        .int().min(1).max(10000).default(1),

    limit: z.coerce.number()
        .int().min(1).max(100).default(20),

    search: z.string().trim().max(200).optional(),

    operation: z.enum([
        "execute",
        "analyze",
        "index_recommendation",
        "benchmark",
        "optimize",
        "verify",
    ]).optional(),

    status: z.enum([
        "success",
        "failed",
    ]).optional(),
}).strict();

export const saveQuerySchema = z.object({
    datasetId: z.literal("ecommerce"),

    title: z.string().trim().min(1).max(150),

    description: z.string().trim().max(1000).optional(),

    query: z.string().trim().min(1).max(10000),
}).strict();

export const updateSavedQuerySchema = z.object({
    title: z.string().trim().min(1).max(150).optional(),

    description: z.string().trim()
        .max(1000).nullable().optional(),

    query: z.string().trim().min(1).max(10000).optional(),

    isFavorite: z.boolean().optional(),
})
.strict()
.refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
);

export const idSchema = z.string().uuid();