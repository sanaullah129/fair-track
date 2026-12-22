import { StyleSheet, Text, View } from "react-native";
import { colors, fontSize, radius, spacing } from "@/theme";
import { formatCurrency } from "@/utils/format";

export function BalanceCard({ profileName, balance }: { profileName: string; balance: number }) {
  return (
    <View style={styles.card}>
      <Text style={styles.caption}>{profileName} · current balance</Text>
      <Text style={styles.balance} numberOfLines={1} adjustsFontSizeToFit>
        {formatCurrency(balance)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.sm },
  caption: { color: colors.primaryMuted, fontSize: fontSize.body },
  balance: { color: colors.surface, fontSize: fontSize.display, fontWeight: "700" },
});
