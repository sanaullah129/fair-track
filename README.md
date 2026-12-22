# Fair Track

Track income and expenses split by profile (yourself, family members, trips, ...).

| Folder | What | Stack | Docs |
|---|---|---|---|
| `server/` | REST API | Express 5, MongoDB/Mongoose, JWT | [server/README.md](server/README.md) |
| `client/` | Web app | React 19, Vite, MUI, TanStack Query | `client/` |
| `mobile/` | iOS / Android / web app | Expo SDK 58 (React Native), Expo Router, TanStack Query | [mobile/README.md](mobile/README.md) |

## Quick start

```bash
# 1. API (needs MongoDB)
cd server && pnpm install && cp .env.example .env && pnpm dev     # :3001

# 2a. Web client
cd client && pnpm install && pnpm dev                              # :5173

# 2b. Mobile app (Node 24 LTS; install Expo Go on your phone)
cd mobile && pnpm install && pnpm start                            # scan the QR code
```

New to React Native? Start with [mobile/README.md](mobile/README.md), then
[mobile/docs/ARCHITECTURE.md](mobile/docs/ARCHITECTURE.md).
