import { StyleSheet, Text } from "react-native";
import { Card } from "@/components/ui";
import { colors, fontSize, spacing } from "@/theme";
import { formatCurrency } from "@/utils/format";

export function StatTile({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Card style={styles.tile}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {formatCurrency(value)}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, gap: spacing.xs },
  label: { fontSize: fontSize.caption, color: colors.textMuted },
  value: { fontSize: fontSize.title, fontWeight: "700" },
});
