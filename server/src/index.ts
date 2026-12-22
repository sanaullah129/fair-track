/**
 * Server entry point.
 *
 * - Local / long-running (`pnpm dev`, `pnpm start`): connects to MongoDB, then listens on PORT.
 * - Vercel (serverless): Vercel sets VERCEL=1 and imports this file's default export as the
 *   request handler. Each cold start bootstraps once; later requests reuse the same app and
 *   MongoDB connection.
 */
import type { Request, Response } from "express";
import envConfig from "./configs/envConfig";
import logger from "./configs/loggerConfig";
import Server from "./Server";

const server = new Server(envConfig);
const ready = server.bootstrap();

if (!process.env.VERCEL) {
    ready
        .then(() => server.run())
        .catch((error) => {
            logger.error({ error: error?.message }, "Failed to bootstrap the server");
            process.exit(1);
        });
}

export default async function handler(req: Request, res: Response): Promise<void> {
    try {
        await ready;
    } catch (error: any) {
        logger.error({ error: error?.message }, "Server not ready");
        res.status(503).json({ message: "Service unavailable" });
        return;
    }
    server.application(req, res);
}
