import { StyleSheet, Text, View } from "react-native";
import { IconButton } from "@/components/ui";
import { colors, fontSize, spacing } from "@/theme";
import type { Category } from "@/types/api";

export function CategoryRow({ category, onEdit, onDelete }: { category: Category; onEdit: (category: Category) => void; onDelete: (category: Category) => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.details}>
        <Text style={styles.name}>{category.name}</Text>
        {category.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {category.description}
          </Text>
        ) : null}
      </View>
      <IconButton icon="create-outline" label={`Edit ${category.name}`} onPress={() => onEdit(category)} />
      <IconButton icon="trash-outline" label={`Delete ${category.name}`} color={colors.expense} onPress={() => onDelete(category)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
  },
  details: { flex: 1, gap: 2 },
  name: { fontSize: fontSize.body, fontWeight: "600", color: colors.text },
  description: { fontSize: fontSize.caption, color: colors.textMuted },
});
