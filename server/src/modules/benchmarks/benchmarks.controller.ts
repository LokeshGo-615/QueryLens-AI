
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  benchmarkSchema,
} from "./benchmarks.schema.js";

import {
  runBenchmark,
} from "./benchmarks.service.js";

export const executeBenchmark = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {

  try {

    const input =
      benchmarkSchema.parse(req.body);

    const result =
      await runBenchmark(input);

    res.status(200).json({

      success: true,

      message:
        "Performance benchmark completed successfully",

      data: result,

    });

  } catch (error) {

    next(error);

  }
};
