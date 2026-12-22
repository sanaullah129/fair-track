# Fair Track — API server

Express 5 + MongoDB (Mongoose 9) REST API. The web client (`../client`) and the mobile
app (`../mobile`) both use it.

## Run locally

```bash
cd server
pnpm install
cp .env.example .env     # then edit MONGODB_URI / JWT_SECRET
pnpm dev                 # http://localhost:3001/api, health check at /api/health
```

You need a MongoDB server. Use a local `mongod` or a free Atlas cluster.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server with auto-reload |
| `pnpm build` / `pnpm start` | Compile to `dist/` / run the compiled server |
| `pnpm test` | All tests (unit + API) against a throwaway in-memory MongoDB |
| `pnpm test:replset` | Same, on a replica set (exercises the transaction path) |
| `pnpm test:coverage` | Tests with a coverage report in `coverage/` |
| `pnpm typecheck` | Type-check source, tests and scripts |
| `pnpm migrate:category-index` | One-time database migration, see below |

`mongodb-memory-server` downloads a MongoDB binary on first run. To use one that is
already installed: `MONGOMS_SYSTEM_BINARY=$(which mongod) pnpm test`. Tests never touch
the database in `.env`.

## Migration: case-insensitive category names (run once per existing database)

Category names are now unique per user regardless of case ("Food" and "food" clash), and
deleted categories no longer block reusing their name. Existing databases still have the
old index. The server keeps working but logs a warning until you migrate:

```bash
pnpm migrate:category-index            # report only: lists duplicates that would block the new index
# merge or rename any duplicates it lists, then:
pnpm migrate:category-index -- --apply # drops the old index and builds the new one
```

## Deploying on Vercel

`vercel.json` routes every request to `src/index.ts`. Its default export is the request
handler. When the `VERCEL` environment variable is set, the server does not open its own
port. Set `MONGODB_URI`, `JWT_SECRET` and `FRONTEND_URL` in the Vercel project settings.

## Architecture

See `CLAUDE.md` for the layer layout (routes, middlewares, controllers, repositories,
models) and the key helpers.
