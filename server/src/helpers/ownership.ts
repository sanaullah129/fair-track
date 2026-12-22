import { Request, Response } from "express";
import { isValidObjectId } from "mongoose";

/**
 * Returns the authenticated user's id, or sends 401 and returns null.
 */
export const requireUserId = (req: Request, res: Response): string | null => {
    const userId = req.user?.userId;
    if (!userId) {
        res.status(401).json({ message: "Unauthorized" });
        return null;
    }
    return userId;
};

/**
 * A route that names a userId must name the caller. Sends 403 and returns false otherwise.
 */
export const ensureSameUser = (req: Request, res: Response, userId: unknown): boolean => {
    if (typeof userId !== "string" || userId !== req.user?.userId) {
        res.status(403).json({ message: "Forbidden" });
        return false;
    }
    return true;
};

/**
 * True when the resource exists and belongs to the user. Use 404 for "not yours"
 * so callers cannot probe which ids exist.
 */
export const isOwnedBy = (resource: { userId?: unknown } | null | undefined, userId: string): boolean =>
    !!resource && String(resource.userId) === userId;

/**
 * Validates an id route param. Sends 400 and returns null when missing or malformed.
 */
export const requireObjectIdParam = (
    res: Response,
    value: unknown,
    label: string
): string | null => {
    if (typeof value !== "string" || !isValidObjectId(value)) {
        res.status(400).json({ message: `Valid ${label} is required` });
        return null;
    }
    return value;
};

export const isDuplicateKeyError = (error: any): boolean => error?.code === 11000;

export const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
