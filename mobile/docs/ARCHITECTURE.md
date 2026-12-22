# How the mobile app works (and how to debug it)

This guide is for someone comfortable with React on the web but new to React Native.

## React Native in one minute

- You write React components the same way, but with different building blocks:
  `<View>` instead of `<div>`, `<Text>` instead of `<p>`/`<span>` (**all text must be
  inside `<Text>`**), `<Pressable>` instead of `<button>`, `<TextInput>` instead of `<input>`,
  `<FlatList>` for long scrolling lists, and `<Modal>` for dialogs.
- There is no CSS. Styles are JavaScript objects made with `StyleSheet.create`. Layout is
  flexbox, but `flexDirection` defaults to **column**.
- The JavaScript runs on the phone. **Metro** (started by `pnpm start`) bundles your code
  and sends it over the network. Saving a file pushes the change instantly ("Fast Refresh").
- `react-native-web` lets the same code run in a browser (`pnpm web`). That's handy for
  quick checks, but always confirm on a real phone too.

## Where the app starts

```
package.json  "main": "expo-router/entry"
      │
      ▼
expo-router   reads src/app/ and turns files into screens
      │
      ▼
src/app/_layout.tsx  RootLayout            ← every screen renders inside this
      │   SafeAreaProvider                  notch/status-bar insets
      │   QueryClientProvider               server-data cache (hooks/queryClient.ts)
      │   SessionProvider                   who is signed in (auth/SessionProvider.tsx)
      ▼
RootNavigator
      status "loading"   → spinner while the saved token is read from secure storage
      status "signedOut" → only sign-in / sign-up exist
      status "signedIn"  → only (app)/ exists → app/(app)/_layout.tsx → bottom tabs
```

Sign-in never calls `navigate()`. Signing in or out changes `status`, and the
`Stack.Protected` guards in `_layout.tsx` swap which screens exist. Expo Router then moves
to an allowed screen. An expired token works the same way: the API client sees a 401, the
session signs out, and the sign-in screen appears.

## How one action flows through the code

Example: the user adds a transaction.

1. **Screen** `app/(app)/index.tsx`: the + button calls `openForm(null)`.
2. **Component** `components/transactions/TransactionFormModal.tsx` validates the fields,
   then calls `create.mutate(input)`.
3. **Hook** `hooks/useTransactions.ts` → `useTransactionMutations` → `transactionsApi.create`.
4. **API module** `api/transactions.ts` → `apiRequest("/transaction", { method: "POST", ... })`.
5. **HTTP** `api/client.ts` adds the `Authorization: Bearer <token>` header, calls `fetch`,
   logs `[api] POST /transaction -> 201 (42 ms)`, and throws `ApiError` on failure.
6. **Server** saves the transaction and recomputes the profile summary.
7. Back in the hook, `onSuccess` **invalidates** the `["transactions"]` and `["summary", id]`
   cache keys. Every mounted screen using them refetches, so the list, the totals and the
   Summary tab all update. Nothing refreshes data by hand.

Reading data is the same in reverse. A screen calls a hook (`useTransactionList`,
`useSummary`, ...). The hook calls TanStack Query's `useQuery` with a key from
`hooks/queryKeys.ts` and a function from `api/`. Query caches the result and returns
`{ data, isLoading, error, refetch }`.

## Rules the code follows

| Rule | Why |
|---|---|
| Screens (`src/app`) only arrange components and hooks. | Files in `src/app` become routes; keeping them thin keeps routing obvious. |
| Only `api/client.ts` calls `fetch`. | One place for headers, errors, logging and the 401 sign-out. |
| Server data lives in TanStack Query, not `useState`. | Caching, loading/error states and refresh after changes come for free. |
| Forms are reset by giving them a new `key`, not with `useEffect`. | Remounting is simpler and avoids flashes of stale values (see `form.key` in screens). |
| Colours and spacing come from `theme/`. | Restyle the app in one file. |
| `confirm()` / `notify()` from `utils/confirm.ts` instead of `Alert.alert`. | `Alert` buttons don't work in the web build. |

## Debugging toolbox

### Logs

`console.log` output from the app shows up **in the terminal running `pnpm start`**. In
development the app already logs:

- `[config] API_URL = http://192.168.1.20:3001/api`: where requests go (printed at launch)
- `[api] GET /summary/abc -> 200 (35 ms)`: every request, with status and duration
- `[api] ... -> network error`: the server could not be reached
- `[session] token rejected by server, signing out`: a 401 ended the session

All of these are wrapped in `if (__DEV__)`, so they are stripped from production builds.

### Debugger

Press `j` in the `pnpm start` terminal to open Chrome DevTools connected to the app. You
can set breakpoints (try `apiRequest` in `api/client.ts`), inspect variables and see
console output. In the web build, use the browser's own DevTools; the Network tab shows
every API call.

### Red and yellow boxes

- **Red screen**: an uncaught error. It shows the message and the component stack. Fix the
  code, save, and the app reloads.
- **Yellow/grey warning toast**: a non-fatal warning. Tap it for details.

### Common problems

| Symptom | Likely cause / fix |
|---|---|
| "Cannot reach the server at http://..." | The API is down or the phone can't reach that address. See the README "Can't connect" checklist; on WSL2 read that section. |
| QR code opens but the app never loads | The phone can't reach Metro on port 8081. Same network or firewall issue; try `pnpm start:tunnel`. |
| "Text strings must be rendered within a `<Text>` component" | A bare string or number inside a `<View>`. Wrap it in `<Text>`. A `{count && <X/>}` with `count = 0` causes this; use `count > 0 ? <X/> : null`. |
| Changed `.env` but nothing happened | `EXPO_PUBLIC_*` values are read at bundle time. Stop `pnpm start` and run `pnpm start --clear`. |
| Strange errors after installing a package | `pnpm start --clear` clears Metro's cache. Install native packages with `npx expo install <name>` so versions match the SDK. |
| "Project is incompatible with this version of Expo Go" | Update Expo Go. It supports only the latest SDK. |
| Data didn't refresh after an action | The mutation's `onSuccess` must invalidate the right key. Compare with `hooks/queryKeys.ts`. |
| Works on web, broken on the phone (or the other way) | Look for `Platform.OS` branches: `auth/sessionStorage.ts` (SecureStore vs localStorage) and `utils/confirm.ts`. |

### Checks before committing

```bash
pnpm typecheck   # TypeScript
pnpm doctor      # Expo config and dependency versions
pnpm export:web  # makes sure the whole app bundles
```

## Adding a screen (worked example)

1. Create `src/app/(app)/reports.tsx` with `export default function ReportsScreen() { ... }`.
2. Register the tab in `src/app/(app)/_layout.tsx`:
   `<Tabs.Screen name="reports" options={{ title: "Reports", tabBarIcon: tabIcon("bar-chart-outline") }} />`
3. Fetch data through a hook in `src/hooks/`, backed by a function in `src/api/`.
4. Build the UI from `components/ui` pieces and add feature components under
   `components/reports/`.
