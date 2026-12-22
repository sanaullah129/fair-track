import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { getErrorMessage } from "@/api/client";
import { ProfileSwitcher } from "@/components/profiles/ProfileSwitcher";
import { SearchBar } from "@/components/transactions/SearchBar";
import { TotalsBar } from "@/components/transactions/TotalsBar";
import { TransactionFormModal } from "@/components/transactions/TransactionFormModal";
import { TransactionRow } from "@/components/transactions/TransactionRow";
import { EmptyState, ErrorState, Fab, LoadingView } from "@/components/ui";
import { useCategoriesById } from "@/hooks/useCategories";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSelectedProfile } from "@/hooks/useSelectedProfile";
import { useTransactionList, useTransactionMutations } from "@/hooks/useTransactions";
import { colors, spacing } from "@/theme";
import type { Transaction } from "@/types/api";
import { confirm, notify } from "@/utils/confirm";
import { categoryLabel, formatCurrency } from "@/utils/format";

/**
 * Route: / (first tab). Lists the selected profile's transactions with search, totals,
 * pull-to-refresh and endless scrolling. Tap a row to edit; "+" adds one.
 */
export default function TransactionsScreen() {
  const { profiles, selected, select, isLoading: profilesLoading, error: profilesError, refetch: refetchProfiles } = useSelectedProfile();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const categoriesById = useCategoriesById();

  const list = useTransactionList(selected?._id, debouncedSearch);
  const { remove } = useTransactionMutations(selected?._id);

  // `formKey` changes on every open so the form remounts with fresh fields.
  const [form, setForm] = useState<{ open: boolean; transaction: Transaction | null; key: number }>({ open: false, transaction: null, key: 0 });
  const openForm = useCallback((transaction: Transaction | null) => setForm((prev) => ({ open: true, transaction, key: prev.key + 1 })), []);
  const closeForm = useCallback(() => setForm((prev) => ({ ...prev, open: false })), []);

  const handleDelete = useCallback(
    async (transaction: Transaction) => {
      const ok = await confirm("Delete transaction", `${categoryLabel(transaction.category, categoriesById)} · ${formatCurrency(transaction.amount)}`);
      if (!ok) return;
      remove.mutate(transaction._id, {
        onError: (error) => notify("Could not delete", getErrorMessage(error)),
      });
    },
    [categoriesById, remove]
  );

  if (profilesLoading) return <LoadingView />;
  if (profilesError) return <ErrorState message={getErrorMessage(profilesError)} onRetry={refetchProfiles} />;
  if (!selected) return <EmptyState title="No active profiles" message="Activate or create a profile on the Profiles tab." />;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <ProfileSwitcher profiles={profiles} selectedId={selected._id} onSelect={select} />
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search category or note" />
        <TotalsBar totals={list.totals} />
      </View>

      {list.isLoading ? (
        <LoadingView />
      ) : list.error ? (
        <ErrorState message={getErrorMessage(list.error)} onRetry={list.refetch} />
      ) : (
        <FlatList
          data={list.transactions}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <TransactionRow
              transaction={item}
              categoryName={categoryLabel(item.category, categoriesById)}
              onPress={openForm}
              onDelete={handleDelete}
            />
          )}
          ItemSeparatorComponent={Separator}
          contentContainerStyle={list.transactions.length === 0 ? styles.emptyList : styles.listContent}
          ListEmptyComponent={
            <EmptyState
              title={debouncedSearch ? "No matches" : "No transactions yet"}
              message={debouncedSearch ? `Nothing matches "${debouncedSearch}".` : "Tap + to add your first one."}
            />
          }
          // Endless scroll: load the next page when the user nears the bottom.
          onEndReached={() => {
            if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={list.isFetchingNextPage ? <ActivityIndicator style={styles.footer} color={colors.primary} /> : undefined}
          refreshControl={<RefreshControl refreshing={list.isRefetching && !list.isFetchingNextPage} onRefresh={() => void list.refetch()} />}
        />
      )}

      <Fab label="Add transaction" onPress={() => openForm(null)} />

      <TransactionFormModal key={form.key} visible={form.open} profileId={selected._id} transaction={form.transaction} onClose={closeForm} />
    </View>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { padding: spacing.lg, gap: spacing.md },
  listContent: { paddingBottom: 96 }, // room for the + button
  emptyList: { flexGrow: 1 },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  footer: { padding: spacing.lg },
});
