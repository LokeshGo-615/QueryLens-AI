
import type {
    Request,
    Response,
    NextFunction,
} from "express";

import {
    recordHistory,
} from "../modules/history/history.service.js";

import type {
    HistoryOperation,
    ReportType,
} from "../modules/history/history.types.js";

const MAX_PENDING_WRITES = 100;

let pendingWrites = 0;

export const trackHistory = (
    operation: HistoryOperation,
    reportType?: ReportType
) => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const userId = req.auth?.userId;

        if (!userId) {
            next();
            return;
        }

        const body = req.body;

        const query =
            body?.query ?? body?.originalQuery;

        const datasetId = body?.datasetId;

        if (
            typeof query !== "string" ||
            query.length > 10000 ||
            !query.trim() ||
            datasetId !== "ecommerce"
        ) {
            next();
            return;
        }

        const startedAt = performance.now();

        let responseBody: any;

        const originalJson = res.json.bind(res);

        res.json = ((data: unknown) => {
            responseBody = data;

            return originalJson(data);
        }) as Response["json"];

        res.once("finish", () => {
            if (pendingWrites >= MAX_PENDING_WRITES) {
                console.warn("History write queue full");
                return;
            }

            const successful =
                res.statusCode >= 200 &&
                res.statusCode < 300 &&
                responseBody?.success !== false;

            const data = responseBody?.data;

            const measuredTime =
                data?.executionTimeMs ??
                data?.metrics?.executionTimeMs;

            const executionTimeMs =
                typeof measuredTime === "number" &&
                Number.isFinite(measuredTime) &&
                measuredTime >= 0
                    ? measuredTime
                    : undefined;

            const reportData =
                successful &&
                reportType &&
                data &&
                typeof data === "object" &&
                !Array.isArray(data)
                    ? data
                    : undefined;

            pendingWrites++;

            void recordHistory({
                userId,
                datasetId,
                query,
                operation,

                status: successful
                    ? "success"
                    : "failed",

                executionTimeMs,

                errorMessage: successful
                    ? undefined
                    : `Operation failed (${res.statusCode})`,

                reportType,
                reportData,
            })
            .catch(() => {
                console.error(
                    "Unable to persist query history"
                );
            })
            .finally(() => {
                pendingWrites--;
            });

            console.log(
                `${operation} completed in ${
                    (performance.now() - startedAt)
                        .toFixed(2)
                } ms`
            );
        });

        next();
    };
};
