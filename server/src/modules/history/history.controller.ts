
import type {
    Request,
    Response,
    NextFunction,
} from "express";

import * as historyService from "./history.service.js";

import {
    historyFiltersSchema,
    saveQuerySchema,
    updateSavedQuerySchema,
    idSchema,
} from "./history.schema.js";

type Handler = (
    req: Request,
    res: Response
) => Promise<void>;

const handle = (handler: Handler) => {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            res.set("Cache-Control", "no-store");

            await handler(req, res);
        } catch (error) {
            next(error);
        }
    };
};

export const listHistory = handle(async (req, res) => {
    const filters = historyFiltersSchema.parse(req.query);

    const data = await historyService.getHistory(
        req.auth!.userId,
        filters
    );

    res.json({ success: true, data });
});

export const historyDetails = handle(async (req, res) => {
    const id = idSchema.parse(req.params.id);

    const data = await historyService.getHistoryDetails(
        req.auth!.userId,
        id
    );

    res.json({ success: true, data });
});

export const removeHistory = handle(async (req, res) => {
    const id = idSchema.parse(req.params.id);

    await historyService.deleteHistory(
        req.auth!.userId,
        id
    );

    res.json({ success: true });
});

export const clearAllHistory = handle(async (req, res) => {
    await historyService.clearHistory(req.auth!.userId);

    res.json({ success: true });
});

export const historyStats = handle(async (req, res) => {
    const data = await historyService.getHistoryStats(
        req.auth!.userId
    );

    res.json({ success: true, data });
});

export const createSavedQuery = handle(async (req, res) => {
    const input = saveQuerySchema.parse(req.body);

    const data = await historyService.saveQuery(
        req.auth!.userId,
        input
    );

    res.status(201).json({ success: true, data });
});

export const listSavedQueries = handle(async (req, res) => {
    const data = await historyService.getSavedQueries(
        req.auth!.userId
    );

    res.json({ success: true, data });
});

export const editSavedQuery = handle(async (req, res) => {
    const id = idSchema.parse(req.params.id);

    const input = updateSavedQuerySchema.parse(req.body);

    const data = await historyService.updateSavedQuery(
        req.auth!.userId,
        id,
        input
    );

    res.json({ success: true, data });
});

export const removeSavedQuery = handle(async (req, res) => {
    const id = idSchema.parse(req.params.id);

    await historyService.deleteSavedQuery(
        req.auth!.userId,
        id
    );

    res.json({ success: true });
});
