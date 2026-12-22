import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import type { Session } from "@/types/api";

/**
 * Persists the session (token + user) between app launches.
 *
 * - iOS/Android: expo-secure-store (Keychain / Android Keystore-backed encrypted storage).
 * - Web: SecureStore is not available in browsers, so localStorage is used instead.
 *
 * Note: on iOS the Keychain survives uninstalling the app; on Android it does not.
 */
const SESSION_KEY = "fair-track.session";

export const loadSession = async (): Promise<Session | null> => {
  try {
    const raw = Platform.OS === "web" ? localStorage.getItem(SESSION_KEY) : await SecureStore.getItemAsync(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return parsed?.token && parsed?.user?._id ? parsed : null;
  } catch (error) {
    // Corrupt or unreadable data: treat as signed out rather than crashing on launch.
    if (__DEV__) console.warn("[session] could not read stored session", error);
    return null;
  }
};

export const saveSession = async (session: Session): Promise<void> => {
  const raw = JSON.stringify(session);
  if (Platform.OS === "web") {
    localStorage.setItem(SESSION_KEY, raw);
    return;
  }
  await SecureStore.setItemAsync(SESSION_KEY, raw);
};

export const clearSession = async (): Promise<void> => {
  if (Platform.OS === "web") {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(SESSION_KEY);
};
