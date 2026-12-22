import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fontSize, radius, spacing } from "@/theme";
import { Button } from "./Button";

interface FormModalProps {
  visible: boolean;
  title: string;
  submitLabel: string;
  onSubmit: () => void;
  onClose: () => void;
  submitting?: boolean;
  /** Shown above the fields, e.g. a server error. */
  error?: string | null;
  children: ReactNode;
}

/**
 * Bottom sheet with a title, scrollable fields and Cancel / Submit buttons. Used by every
 * create/edit form. KeyboardAvoidingView keeps the fields visible above the keyboard.
 */
export function FormModal({ visible, title, submitLabel, onSubmit, onClose, submitting, error, children }: FormModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={styles.backdrop} onPress={submitting ? undefined : onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
          <Text style={styles.title}>{title}</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.fields}>
            {children}
          </ScrollView>
          <View style={styles.actions}>
            <Button label="Cancel" variant="secondary" onPress={onClose} disabled={submitting} style={styles.flex} />
            <Button label={submitLabel} onPress={onSubmit} loading={submitting} style={styles.flex} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    maxHeight: "90%",
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  title: { fontSize: fontSize.title, fontWeight: "700", color: colors.text },
  error: {
    color: colors.expense,
    backgroundColor: colors.expenseMuted,
    padding: spacing.md,
    borderRadius: radius.sm,
    fontSize: fontSize.body,
  },
  fields: { gap: spacing.lg, paddingBottom: spacing.sm },
  actions: { flexDirection: "row", gap: spacing.md },
});
