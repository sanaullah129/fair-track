import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { getErrorMessage } from "@/api/client";
import { ProfileSwitcher } from "@/components/profiles/ProfileSwitcher";
import { BalanceCard } from "@/components/summary/BalanceCard";
import { StatTile } from "@/components/summary/StatTile";
import { TransactionRow } from "@/components/transactions/TransactionRow";
import { Card, EmptyState, ErrorState, LoadingView } from "@/components/ui";
import { useCategoriesById } from "@/hooks/useCategories";
import { useSelectedProfile } from "@/hooks/useSelectedProfile";
import { useSummary } from "@/hooks/useSummary";
import { useRecentTransactions } from "@/hooks/useTransactions";
import { colors, fontSize, spacing } from "@/theme";
import { categoryLabel } from "@/utils/format";

/** Route: /summary. Balance, income/expense totals and the latest transactions. */
export default function SummaryScreen() {
  const { profiles, selected, select, isLoading: profilesLoading, error: profilesError, refetch: refetchProfiles } = useSelectedProfile();
  const summary = useSummary(selected?._id);
  const recent = useRecentTransactions(selected?._id);
  const categoriesById = useCategoriesById();

  if (profilesLoading) return <LoadingView />;
  if (profilesError) return <ErrorState message={getErrorMessage(profilesError)} onRetry={refetchProfiles} />;
  if (!selected) return <EmptyState title="No active profiles" message="Activate or create a profile on the Profiles tab." />;
  if (summary.error) return <ErrorState message={getErrorMessage(summary.error)} onRetry={summary.refetch} />;

  const refresh = () => {
    void summary.refetch();
    void recent.refetch();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={summary.isRefetching || recent.isRefetching} onRefresh={refresh} />}
    >
      <ProfileSwitcher profiles={profiles} selectedId={selected._id} onSelect={select} />

      {summary.isLoading || !summary.data ? (
        <LoadingView />
      ) : (
        <>
          <BalanceCard profileName={selected.name} balance={summary.data.currentBalance} />
          <View style={styles.stats}>
            <StatTile label="Total income" value={summary.data.totalIncome} color={colors.income} />
            <StatTile label="Total expenses" value={summary.data.totalExpense} color={colors.expense} />
          </View>
        </>
      )}

      <Text style={styles.sectionTitle}>Recent transactions</Text>
      <Card style={styles.recentCard}>
        {recent.isLoading ? (
          <LoadingView />
        ) : (recent.data ?? []).length === 0 ? (
          <EmptyState title="No transactions yet" />
        ) : (
          recent.data!.map((transaction, index) => (
            <View key={transaction._id} style={index > 0 ? styles.divider : undefined}>
              <TransactionRow transaction={transaction} categoryName={categoryLabel(transaction.category, categoriesById)} />
            </View>
          ))
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  stats: { flexDirection: "row", gap: spacing.md },
  sectionTitle: { fontSize: fontSize.title, fontWeight: "700", color: colors.text },
  recentCard: { padding: 0, overflow: "hidden", minHeight: 120 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
