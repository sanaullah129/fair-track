import { Alert, Platform } from "react-native";

/**
 * Asks the user to confirm a destructive action. Resolves true when they confirm.
 *
 * Alert.alert with buttons does nothing in a web browser (react-native-web has no native
 * dialog), so the web build falls back to window.confirm.
 */
export const confirm = (title: string, message: string, confirmLabel = "Delete"): Promise<boolean> => {
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
      { text: confirmLabel, style: "destructive", onPress: () => resolve(true) },
    ]);
  });
};

/** Shows a simple message (errors, results). Works on native and web. */
export const notify = (title: string, message?: string): void => {
  if (Platform.OS === "web") {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
};
