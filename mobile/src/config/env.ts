import Constants from "expo-constants";

/**
 * Where the API lives. Resolved once at startup, in this order:
 *
 * 1. EXPO_PUBLIC_API_URL from mobile/.env — use for a deployed server or a tunnel.
 * 2. The computer running the Expo dev server. A phone cannot reach "localhost" on your
 *    computer (localhost on the phone is the phone), so we reuse the address the phone
 *    already used to download the app: Constants.expoConfig.hostUri, e.g. "192.168.1.20:8081".
 * 3. localhost — works for the iOS simulator and for the app running in a web browser.
 *
 * EXPO_PUBLIC_* values are copied into the app bundle at build time, so they are visible to
 * anyone with the app: never put secrets in them. Restart `pnpm start` after editing .env.
 */
const API_PORT = process.env.EXPO_PUBLIC_API_PORT || "3001";

const resolveApiUrl = (): string => {
  const explicitUrl = process.env.EXPO_PUBLIC_API_URL;
  if (explicitUrl) {
    return explicitUrl.replace(/\/+$/, "");
  }

  const devServerHost = Constants.expoConfig?.hostUri?.split(":")[0];
  if (devServerHost) {
    return `http://${devServerHost}:${API_PORT}/api`;
  }

  return `http://localhost:${API_PORT}/api`;
};

export const API_URL = resolveApiUrl();

if (__DEV__) {
  // First thing to check when "Network request failed" appears: is this address reachable
  // from the phone? Open it + "/health" in the phone's browser; it should say {"status":"OK"}.
  console.log(`[config] API_URL = ${API_URL}`);
}
