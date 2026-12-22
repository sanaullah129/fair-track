import { useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { getErrorMessage } from "@/api/client";
import { CategoryFormModal } from "@/components/categories/CategoryFormModal";
import { CategoryRow } from "@/components/categories/CategoryRow";
import { EmptyState, ErrorState, Fab, LoadingView } from "@/components/ui";
import { useCategories, useCategoryMutations } from "@/hooks/useCategories";
import { colors } from "@/theme";
import type { Category } from "@/types/api";
import { confirm, notify } from "@/utils/confirm";

/** Route: /categories. Saved categories appear as quick picks in the transaction form. */
export default function CategoriesScreen() {
  const categories = useCategories();
  const { remove } = useCategoryMutations();
  const [form, setForm] = useState<{ open: boolean; category: Category | null; key: number }>({ open: false, category: null, key: 0 });

  const openForm = (category: Category | null) => setForm((prev) => ({ open: true, category, key: prev.key + 1 }));

  const handleDelete = async (category: Category) => {
    const ok = await confirm("Delete category", `Delete "${category.name}"? Existing transactions keep their category text.`);
    if (!ok) return;
    remove.mutate(category._id, { onError: (error) => notify("Could not delete category", getErrorMessage(error)) });
  };

  if (categories.isLoading) return <LoadingView />;
  if (categories.error) return <ErrorState message={getErrorMessage(categories.error)} onRetry={categories.refetch} />;

  return (
    <View style={styles.screen}>
      <FlatList
        data={categories.data ?? []}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <CategoryRow category={item} onEdit={openForm} onDelete={handleDelete} />}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={<EmptyState icon="pricetags-outline" title="No categories yet" message="Tap + to add one, e.g. Groceries or Rent." />}
        contentContainerStyle={(categories.data ?? []).length === 0 ? styles.emptyList : styles.listContent}
        refreshing={categories.isRefetching}
        onRefresh={() => void categories.refetch()}
      />
      <Fab label="Add category" onPress={() => openForm(null)} />
      <CategoryFormModal key={form.key} visible={form.open} category={form.category} onClose={() => setForm((prev) => ({ ...prev, open: false }))} />
    </View>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  listContent: { paddingBottom: 96 },
  emptyList: { flexGrow: 1 },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
});
