
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  analyzeQuerySchema,
} from "./analysis.schema.js";

import {
  analyzeQuery,
} from "./analysis.service.js";

export const runAnalysis = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {

  try {
    const input =
      analyzeQuerySchema.parse(req.body);

    const result = await analyzeQuery(input);

    res.status(200).json({
      success: true,
      message: "Query analyzed successfully",
      data: result,
    });

  } catch (error) {
    next(error);
  }
};
