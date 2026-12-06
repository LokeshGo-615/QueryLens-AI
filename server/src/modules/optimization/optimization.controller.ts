
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  optimizeQuerySchema,
} from "./optimization.schema.js";

import {
  optimizeQuery,
} from "./optimization.service.js";

export const executeOptimization = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {

  try {

    const input =
      optimizeQuerySchema.parse(req.body);

    const result =
      await optimizeQuery(input);

    res.status(200).json({

      success: true,

      message:
        "AI query optimization report generated successfully",

      data: result,

    });

  } catch (error) {

    next(error);

  }
};
