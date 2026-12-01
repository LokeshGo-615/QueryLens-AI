
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getDatasets,
  getDatasetSchema,
} from "./datasets.service.js";

export const listDatasets = (
  _req: Request,
  res: Response
): void => {
  const datasets = getDatasets();

  res.status(200).json({
    success: true,
    data: datasets,
  });
};

export const fetchDatasetSchema = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const schema = await getDatasetSchema();

    res.status(200).json({
      success: true,
      data: schema,
    });
  } catch (error) {
    next(error);
  }
};
