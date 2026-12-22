import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { colors, fontSize, radius, spacing } from "@/theme";

interface TextFieldProps extends TextInputProps {
  label: string;
  /** Shown in red under the input. */
  error?: string;
}

/** Labelled text input. Accepts every TextInput prop (keyboardType, secureTextEntry, ...). */
export function TextField({ label, error, style, multiline, ...inputProps }: TextFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline, error ? styles.inputError : null, style]}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: { fontSize: fontSize.caption, fontWeight: "600", color: colors.textMuted },
  input: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: fontSize.body,
    color: colors.text,
  },
  multiline: { minHeight: 88, paddingTop: spacing.md, textAlignVertical: "top" },
  inputError: { borderColor: colors.expense },
  error: { fontSize: fontSize.caption, color: colors.expense },
});
