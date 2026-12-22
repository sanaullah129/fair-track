import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontSize, spacing } from "@/theme";
import { Button } from "./Button";

/** Full-area spinner while data loads. */
export function LoadingView() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

/** Friendly placeholder for empty lists. */
export function EmptyState({ icon = "file-tray-outline", title, message }: { icon?: keyof typeof Ionicons.glyphMap; title: string; message?: string }) {
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={40} color={colors.textMuted} />
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

/** Error message with an optional retry button. */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <Ionicons name="cloud-offline-outline" size={40} color={colors.expense} />
      <Text style={styles.title}>Could not load data</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? <Button label="Try again" variant="secondary" onPress={onRetry} style={styles.retry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.sm },
  title: { fontSize: fontSize.title, fontWeight: "600", color: colors.text, textAlign: "center" },
  message: { fontSize: fontSize.body, color: colors.textMuted, textAlign: "center" },
  retry: { marginTop: spacing.md, minWidth: 160 },
});
