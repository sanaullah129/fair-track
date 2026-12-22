import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui";
import { colors, fontSize, spacing } from "@/theme";
import type { TransactionTotals } from "@/types/api";
import { formatCurrency } from "@/utils/format";

/** Income, expenses and net for every transaction matching the current search. */
export function TotalsBar({ totals }: { totals: TransactionTotals }) {
  const net = totals.credit - totals.debit;
  const items = [
    { label: "Income", value: totals.credit, color: colors.income },
    { label: "Expenses", value: totals.debit, color: colors.expense },
    { label: "Net", value: net, color: net >= 0 ? colors.income : colors.expense },
  ];

  return (
    <Card style={styles.card}>
      {items.map((item) => (
        <View key={item.label} style={styles.item}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={[styles.value, { color: item.color }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatCurrency(item.value)}
          </Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", paddingVertical: spacing.md },
  item: { flex: 1, alignItems: "center", gap: 2 },
  label: { fontSize: fontSize.caption, color: colors.textMuted },
  value: { fontSize: fontSize.body, fontWeight: "700" },
});
