import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { IconButton } from "@/components/ui";
import { colors, fontSize, radius, spacing } from "@/theme";
import type { Transaction } from "@/types/api";
import { formatDateTime, formatSignedAmount } from "@/utils/format";

interface TransactionRowProps {
  transaction: Transaction;
  categoryName: string;
  /** Omit to render a read-only row (Summary tab). */
  onPress?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
}

/**
 * One line in a transaction list. Wrapped in memo so long lists only re-render rows whose
 * data actually changed.
 */
export const TransactionRow = memo(function TransactionRow({ transaction, categoryName, onPress, onDelete }: TransactionRowProps) {
  const isIncome = transaction.type === "credit";
  const accent = isIncome ? colors.income : colors.expense;

  // The delete button is a sibling of the tappable area, not inside it: nested pressables
  // let a tap on the trash icon also trigger "edit" in the web build.
  return (
    <View style={styles.row}>
      <Pressable
        disabled={!onPress}
        onPress={() => onPress?.(transaction)}
        accessibilityRole={onPress ? "button" : undefined}
        accessibilityHint={onPress ? "Edit transaction" : undefined}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={[styles.icon, { backgroundColor: isIncome ? colors.incomeMuted : colors.expenseMuted }]}>
          <Ionicons name={isIncome ? "trending-up" : "trending-down"} size={18} color={accent} />
        </View>

        <View style={styles.details}>
          <Text style={styles.category} numberOfLines={1}>
            {categoryName}
          </Text>
          {transaction.note ? (
            <Text style={styles.note} numberOfLines={1}>
              {transaction.note}
            </Text>
          ) : null}
          <Text style={styles.date}>{formatDateTime(transaction.date)}</Text>
        </View>

        <Text style={[styles.amount, { color: accent }]}>{formatSignedAmount(transaction.amount, transaction.type)}</Text>
      </Pressable>

      {onDelete ? <IconButton icon="trash-outline" label="Delete transaction" color={colors.expense} onPress={() => onDelete(transaction)} /> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: spacing.sm,
    backgroundColor: colors.surface,
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
  },
  pressed: { backgroundColor: colors.background },
  icon: { width: 36, height: 36, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  details: { flex: 1, gap: 2 },
  category: { fontSize: fontSize.body, fontWeight: "600", color: colors.text },
  note: { fontSize: fontSize.caption, color: colors.textMuted },
  date: { fontSize: fontSize.caption, color: colors.textMuted },
  amount: { fontSize: fontSize.body, fontWeight: "700" },
});
