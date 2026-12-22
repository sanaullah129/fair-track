import express from "express";
import type { Express, NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import swaggerUi from "swagger-ui-express";
import { IEnvConfig } from "./configs/IEnvConfig";
import logger from "./configs/loggerConfig";
import { getSwaggerOptions } from "./configs/swaggerConfig";
import router from "./router";

export default class Server {
    private app: Express;
    constructor(private config: IEnvConfig) {
        // Initialize server
        this.app = express();
    }

    get application(): Express {
        return this.app;
    }

    private bootstrapped = false;

    public async bootstrap(): Promise<void> {
        if (this.bootstrapped) return;
        await this.connectDb();
        this.setUpBodyParser();
        this.setUpCookieParser();
        this.setUpCors();
        // this.setUpSwagger();
        this.setUpRoutes();
        this.bootstrapped = true;
    }

    private async connectDb(): Promise<void> {
        try {
            const { mongodbUri } = this.config;
            logger.info('Connecting to MongoDB...');
            await mongoose.connect(mongodbUri);
            logger.info('MongoDB connected successfully');
            this.reportIndexProblems();
        } catch (error: any) {
            logger.error('[server]: Unable to connect to the database: ' + (error?.message || error));
            // Let the caller decide: the local entry exits, the serverless handler returns 503.
            throw error;
        }
    }

    /**
     * Mongoose builds schema indexes in the background after connecting; a failure (e.g. the
     * category name index while case-insensitive duplicates exist) is otherwise silent.
     */
    private reportIndexProblems(): void {
        for (const name of mongoose.modelNames()) {
            mongoose.model(name).init().catch((error: any) => {
                logger.warn(
                    { model: name, error: error?.message },
                    'Index build failed. For categories, run `pnpm migrate:category-index` (see server README).'
                );
            });
        }
    }

    private setUpRoutes(): void {
        const { apiPrefix } = this.config;
        this.app.use(apiPrefix, router);

        // Global 404 handler for undefined routes
        this.app.use((req, res) => {
            logger.warn(
                { method: req.method, path: req.path },
                "Route not found"
            );
            res.status(404).json({
                message: "Route not found",
                path: req.path,
                method: req.method,
            });
        });

        // Global error handler: malformed JSON bodies, oversized payloads and anything
        // thrown outside a handler's own try/catch get a JSON response instead of HTML.
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        this.app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
            const status = typeof err?.status === "number" ? err.status : 500;
            logger.error({ error: err?.message, path: req.path }, "Unhandled request error");
            res.status(status).json({
                message: status >= 500 ? "Internal server error" : err?.message || "Bad request",
            });
        });
    }

    private setUpSwagger(): void {
        const swaggerSpec = getSwaggerOptions(this.config);
        this.app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
            swaggerOptions: {
                persistAuthorization: true,
            },
            customCss: '.swagger-ui .topbar { display: none }',
        }));
        logger.info('Swagger UI available at /api-docs');
    }

     public setUpBodyParser(): void {
        this.app.use(bodyParser.json({ limit: '1mb' }));
        this.app.use(bodyParser.urlencoded({ extended: true, limit: '1mb' }));
    }

    public setUpCors(): void {
        // FRONTEND_URL may list several origins separated by commas, e.g. the web client and
        // Expo web: "http://localhost:5173,http://localhost:8081". Native apps send no Origin
        // header and are not affected by CORS.
        const allowedOrigins = this.config.frontendUrl
            .split(',')
            .map((origin) => origin.trim())
            .filter(Boolean);
        logger.info({ allowedOrigins }, 'Setting up CORS');
        this.app.use(
            cors({
                origin: allowedOrigins,
                credentials: true,
            })
        );
    }

    public setUpCookieParser(): void {
        this.app.use(cookieParser());
    }
    public run(): void {
        const { port = 3001 } = this.config;
        this.app.listen(port, () => {
            logger.info(`[server]: Server is running at http://localhost:${port}`);
        });
    }
}