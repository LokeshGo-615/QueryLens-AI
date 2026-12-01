
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { executeQuerySchema } from "./queries.schema.js";

import { executeQuery } from "./queries.service.js";

export const runQuery = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const input = executeQuerySchema.parse(req.body);

    const result = await executeQuery(input);

    res.status(200).json({
      success: true,
      message: "Query executed successfully",
      data: result,
    });

  } catch (error) {
    next(error);
  }
};
