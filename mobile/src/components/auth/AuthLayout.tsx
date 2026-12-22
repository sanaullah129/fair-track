import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fontSize, radius, spacing } from "@/theme";

/** Shared frame for the sign-in and sign-up screens. */
export function AuthLayout({ title, subtitle, error, children }: { title: string; subtitle: string; error?: string | null; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.brand}>Fair Track</Text>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.form}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", padding: spacing.xl, gap: spacing.xl, maxWidth: 480, width: "100%", alignSelf: "center" },
  header: { gap: spacing.xs },
  brand: { fontSize: fontSize.body, fontWeight: "700", color: colors.primary },
  title: { fontSize: fontSize.heading, fontWeight: "700", color: colors.text },
  subtitle: { fontSize: fontSize.body, color: colors.textMuted },
  error: { color: colors.expense, backgroundColor: colors.expenseMuted, padding: spacing.md, borderRadius: radius.sm },
  form: { gap: spacing.lg },
});
