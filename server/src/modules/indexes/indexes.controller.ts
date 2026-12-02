
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  recommendIndexesSchema,
} from "./indexes.schema.js";

import {
  recommendIndexes,
} from "./indexes.service.js";

export const runIndexRecommendation =
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    try {

      const input =
        recommendIndexesSchema.parse(
          req.body
        );

      const result =
        await recommendIndexes(input);

      res.status(200).json({

        success: true,

        message:
          "Index recommendations generated successfully",

        data: result,

      });

    } catch (error) {

      next(error);

    }
  };
