/**
 * ROOT LAYOUT — the app's real entry point.
 *
 * Startup order:
 *   1. package.json "main": "expo-router/entry" boots Expo Router.
 *   2. Expo Router renders this file first, for every screen.
 *   3. The providers below make shared things available to all screens:
 *        SafeAreaProvider     - notch / status bar insets
 *        QueryClientProvider  - server data cache (hooks/queryClient.ts)
 *        SessionProvider      - who is signed in (auth/SessionProvider.tsx)
 *   4. RootNavigator picks which screens exist based on the session.
 *
 * File-based routing: every file in src/app is a screen; its path is its URL.
 *   app/sign-in.tsx        -> /sign-in
 *   app/(app)/index.tsx    -> /            ((app) is a "group": folder name not in the URL)
 *   app/(app)/summary.tsx  -> /summary
 */
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SessionProvider, useSession } from "@/auth/SessionProvider";
import { LoadingView } from "@/components/ui";
import { queryClient } from "@/hooks/queryClient";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

/**
 * Auth gate. Stack.Protected only registers its screens while `guard` is true, so a
 * signed-out user cannot reach (app) and a signed-in user cannot see sign-in. When the
 * session changes (sign in, sign out, expired token) Expo Router moves to an allowed screen.
 */
function RootNavigator() {
  const { status } = useSession();

  if (status === "loading") {
    return <LoadingView />; // reading the saved session from secure storage
  }

  const signedIn = status === "signedIn";

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
      </Stack.Protected>
    </Stack>
  );
}
