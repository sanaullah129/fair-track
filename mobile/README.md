# Fair Track — mobile app

The Fair Track app for iPhone, Android and the web browser. It uses the same API as the web
client (`../server`).

Built with:

| Tool | What it does here |
|---|---|
| [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) (React Native 0.88, React 19.3) | Runs React code as a native app. Handles building, the dev server and native modules. |
| [Expo Router](https://docs.expo.dev/router/introduction/) | Navigation by files: each file in `src/app/` is a screen. |
| [TanStack Query](https://tanstack.com/query/latest) | Fetches and caches API data, and refetches it after changes. The web client uses it too. |
| [expo-secure-store](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/) | Stores the login token encrypted on the phone. |
| TypeScript (strict) | Type checking. `pnpm typecheck` |

If you have never used React Native, read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) after
this file. It explains how the code fits together and how to debug it.

---

## 1. One-time setup

### On your computer

1. **Node.js 24 LTS.** Expo SDK 58 supports even-numbered Node releases (22.13+ or 24.3+).
   Odd releases such as Node 25 are not supported. Check with `node -v`. With
   [nvm](https://github.com/nvm-sh/nvm): `nvm install 24 && nvm use 24`.
2. **pnpm**: `corepack enable` (comes with Node), or `npm install -g pnpm`.
3. **MongoDB** and the **API server** running. See `../server/README.md`.

### On your phone (easiest way to try the app)

Install **Expo Go** from the App Store or Google Play. Expo Go is a ready-made app that
loads your JavaScript over the network, so you do not need Xcode or Android Studio.

> Expo Go only supports the newest Expo SDK. This project uses SDK 58. If Expo Go says the
> project is incompatible, update Expo Go from the store.

---

## 2. Install and run

```bash
cd mobile
pnpm install          # first time, and after pulling changes to package.json
pnpm start            # starts the Expo dev server (Metro) and shows a QR code
```

Start the API in a second terminal first (`cd server && pnpm dev`).

The `pnpm start` terminal accepts these keys:

| Key | Action |
|---|---|
| scan the QR code | iPhone: use the Camera app. Android: use the Expo Go app. |
| `w` | Open the app in your web browser. This is the quickest check and needs no phone. |
| `a` / `i` | Open in the Android emulator / iOS simulator, if you have one installed. |
| `r` | Reload the app. |
| `j` | Open the JavaScript debugger (Chrome DevTools). |
| `m` | Toggle the in-app developer menu. You can also shake the phone. |

Other scripts:

```bash
pnpm web            # same as `pnpm start`, then press w
pnpm start:tunnel   # share the dev server through an Expo tunnel (see "Can't connect")
pnpm typecheck      # TypeScript check, no output means no errors
pnpm doctor         # expo-doctor: checks versions and config
pnpm export:web     # production web build into dist/
```

### How the app finds the API

You normally don't configure anything. See `src/config/env.ts`:

1. If `EXPO_PUBLIC_API_URL` is set in `mobile/.env`, that address is used.
2. Otherwise the app uses **the same computer that runs `pnpm start`**, on port `3001`.
   It gets that computer's network address from the Expo dev server.
3. Otherwise it uses `http://localhost:3001/api` (web browser and iOS simulator).

The resolved address is printed in the `pnpm start` terminal as `[config] API_URL = ...`.

To override it: `cp .env.example .env`, edit it, and restart `pnpm start`. Expo only reads
`.env` at startup.

---

## 3. "Can't connect" checklist

Work through these in order:

1. **Is the API running?** On the computer, open `http://localhost:3001/api/health` in a
   browser. It should show `{"status":"OK"}`.
2. **Can the phone reach it?** Find the `[config] API_URL = ...` line in the `pnpm start`
   output. Open that address with `/health` on the end in the **phone's** browser.
   - It works: the problem is in the app. Read the `[api]` log lines in the terminal.
   - It doesn't work: it's a network problem. Check that the phone and computer are on the
     same Wi-Fi and that the firewall allows ports **8081** (Metro) and **3001** (API).
     Guest networks or networks with client isolation block phone-to-computer traffic.
3. **Web build only:** the browser blocks the API unless the app's address is listed in
   the server's `FRONTEND_URL`. Example: `http://localhost:5173,http://localhost:8081`.

### Windows + WSL2 (important)

WSL2 runs Linux behind a virtual network that your phone cannot reach directly. Pick one
of these:

- **A: Use the web browser.** Run `pnpm web`. Windows forwards `localhost` into WSL, so
  this works with no setup. It's good for checking logic and layout.
- **B: Mirrored networking (recommended for a real phone).** WSL then shares Windows'
  network address:
  1. In Windows, create or edit `C:\Users\<you>\.wslconfig`:
     ```ini
     [wsl2]
     networkingMode=mirrored
     ```
  2. In PowerShell, run `wsl --shutdown`, then reopen your WSL terminal.
  3. Allow inbound TCP 8081 and 3001 in Windows Defender Firewall. If it still fails,
     allow them for the Hyper-V firewall too (search "WSL mirrored networking firewall").
  4. If the QR code shows a `172.x` address, set your PC's Wi-Fi IP (from `ipconfig` in
     Windows) before starting:
     `REACT_NATIVE_PACKAGER_HOSTNAME=192.168.x.y pnpm start`
- **C: Tunnel.** `pnpm start:tunnel` makes the app itself load anywhere. The API still
  needs a public address: deploy the server, or expose port 3001 with a tunnel tool such
  as `cloudflared` or `ngrok`, and put that URL in `EXPO_PUBLIC_API_URL`.

---

## 4. Project layout

```
mobile/
├── app.json              Expo config: name, URL scheme, plugins
├── package.json          "main": "expo-router/entry" ← where the app starts
├── tsconfig.json         TypeScript; "@/..." means "src/..."
├── .env.example          optional API address override
├── docs/ARCHITECTURE.md  how it all fits together + debugging guide
└── src/
    ├── app/              SCREENS (file = route). Keep these thin.
    │   ├── _layout.tsx        root: providers + sign-in gate   ← read this first
    │   ├── sign-in.tsx        /sign-in
    │   ├── sign-up.tsx        /sign-up
    │   ├── +not-found.tsx     unknown URLs
    │   └── (app)/             signed-in area (the folder name is not part of the URL)
    │       ├── _layout.tsx    bottom tabs + sign-out button
    │       ├── index.tsx      / → Transactions
    │       ├── summary.tsx    /summary
    │       ├── profiles.tsx   /profiles
    │       └── categories.tsx /categories
    ├── api/              HTTP calls only (client.ts does fetch; one file per resource)
    ├── auth/             session: SessionProvider (state) + sessionStorage (secure store)
    ├── hooks/            data hooks on top of api/ (TanStack Query), shared state
    ├── components/
    │   ├── ui/           generic building blocks: Button, TextField, FormModal, ...
    │   ├── transactions/ TransactionRow, TransactionFormModal, TotalsBar, SearchBar
    │   ├── profiles/     ProfileRow, ProfileFormModal, ProfileSwitcher
    │   ├── categories/   CategoryRow, CategoryFormModal
    │   ├── summary/      BalanceCard, StatTile
    │   └── auth/         AuthLayout
    ├── config/env.ts     API address resolution
    ├── theme/            colours, spacing, font sizes
    ├── types/api.ts      data shapes shared with the server
    └── utils/            formatting, dates, confirm dialogs
```

Dependencies only point downward: screens → components/hooks → api → config. A component
never calls `fetch` itself.

---

## 5. Building a real app (later)

Expo Go is for development. To get an installable app or publish to the stores, use
**EAS Build** (`npm i -g eas-cli`, `eas build`). You can also make a *development build* with
`npx expo run:android` / `npx expo run:ios`, which requires Android Studio / Xcode. Before
building, set `EXPO_PUBLIC_API_URL` to your deployed server, because a phone in the wild
cannot reach your laptop. See https://docs.expo.dev/build/introduction/.
