# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `pnpm install` - Install dependencies (project uses pnpm@10.27.0)
- `pnpm build` - Compile TypeScript to JavaScript (`npx tsc`, output to `dist/`)
- `pnpm dev` - Start development server with nodemon (`nodemon src/index.ts`)
- `pnpm start` - Run compiled server (`node dist/index.js`)
- `pnpm test` - Jest + supertest against an in-memory MongoDB (mongodb-memory-server). Set `MONGOMS_SYSTEM_BINARY=/usr/bin/mongod` to reuse a local mongod instead of downloading one.
- `pnpm test:replset` - Same suite on a replica set, so the MongoDB transaction path is exercised
- `pnpm typecheck` - Type-check src, tests and scripts
- `pnpm migrate:category-index` - Report case-insensitive duplicate categories; `-- --apply` swaps the old index for the new one

Tests live next to code as `*.spec.ts`; API tests in `src/__tests__/api/`, helpers in `src/__tests__/setup/`. Never point tests at the `.env` MONGODB_URI.

## Architecture

Fair-track is an Express + MongoDB (Mongoose) REST API server for expense/income tracking.

### Layered Structure

Requests flow: **Routes → Middlewares → Controllers → Repositories → Models**

- **Routes** (`src/routes/`) - Express route definitions, mount under `/api` prefix (configurable via `API_PREFIX` env var)
- **Middlewares** (`src/middlewares/`) - Per-resource folders with validation, auth (`auth.middleware.ts`), and audit logging (`audit.middleware.ts`)
- **Controllers** (`src/controllers/`) - Business logic, calls repositories
- **Repositories** (`src/repositories/`) - Database access layer, wraps Mongoose models
- **Models** (`src/models/`) - Mongoose schemas: User, Profile, Category, Transaction, Summary (+ `Base.model.ts`, `IModels.ts` for shared interfaces)

### Key Files

- `src/index.ts` - Entry point. Bootstraps the Server; listens on PORT unless `VERCEL` is set, and default-exports a request handler for Vercel (`vercel.json`)
- `src/Server.ts` - Express app setup: DB connection, middleware, routes, error handling
- `src/router.ts` - Top-level route mounting (`/user`, `/category`, `/transaction`, `/profile`, `/summary`, `/health`)
- `src/configs/envConfig.ts` - Environment config via dotenv (see `.env.example`)
- `src/configs/loggerConfig.ts` - Pino logger setup
- `src/helpers/jwt.ts` - JWT token generation/verification (HTTP-only cookie `token` for web, `Authorization: Bearer` for mobile)
- `src/helpers/ownership.ts` - Ownership checks: the user id always comes from the token, never the request. 403 for another user's id in a param, 404 for a resource the caller doesn't own
- `src/helpers/dbTransaction.ts` - `runInTransaction`: uses a MongoDB transaction on replica sets, otherwise runs the (retry-safe) steps without one
- Summaries are recomputed from transactions with an aggregate after every write (`recomputeSummaryForProfile`), never incremented
- `src/middlewares/auth.middleware.ts` - Verifies JWT from cookie, attaches `req.user` (extends Express Request type)

### Configuration

Copy `.env.example` to `.env`. Key variables: `PORT` (default 3001), `MONGODB_URI`, `JWT_SECRET` (required in production), `JWT_EXPIRE`, `BCRYPT_ROUNDS`, `FRONTEND_URL` (comma-separated CORS origins).

### TypeScript

- Target: NodeNext module system with NodeNext module resolution
- Output: `dist/` directory
- Source: `src/` directory
- No `.js` extensions in imports (project uses TypeScript paths without ESM file extensions)

### API Documentation

Swagger/OpenAPI is configured in `src/configs/swaggerConfig.ts` but currently **disabled** (commented out in `Server.ts` line 29). Uncomment `this.setUpSwagger()` to enable at `/api-docs`.
