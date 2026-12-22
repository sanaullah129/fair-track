import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Chip, FormModal, SegmentedControl, TextField } from "@/components/ui";
import { getErrorMessage } from "@/api/client";
import { useCategories } from "@/hooks/useCategories";
import { useTransactionMutations } from "@/hooks/useTransactions";
import { colors, spacing } from "@/theme";
import type { Category, Transaction, TransactionInput, TransactionType } from "@/types/api";
import { daysAgo, fromDateInput, toDateInput } from "@/utils/date";
import { categoryLabel } from "@/utils/format";

interface TransactionFormModalProps {
  visible: boolean;
  profileId: string;
  /** Present when editing; absent when adding. */
  transaction?: Transaction | null;
  onClose: () => void;
}

/**
 * Add / edit form. The parent passes a new `key` each time it opens (see
 * app/(app)/index.tsx), so the fields start fresh without effects that reset state.
 */
export function TransactionFormModal({ visible, profileId, transaction, onClose }: TransactionFormModalProps) {
  const isEditing = Boolean(transaction);
  const { data: categories = [] } = useCategories();
  const { create, update } = useTransactionMutations(profileId);

  const categoriesById = new Map<string, Category>(categories.map((category) => [category._id, category]));
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : "");
  const [type, setType] = useState<TransactionType>(transaction?.type ?? "debit");
  const [category, setCategory] = useState(transaction ? categoryLabel(transaction.category, categoriesById) : "");
  const [date, setDate] = useState(toDateInput(transaction ? new Date(transaction.date) : new Date()));
  const [note, setNote] = useState(transaction?.note ?? "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const mutation = isEditing ? update : create;

  const validate = (): TransactionInput | null => {
    const errors: Record<string, string> = {};
    const parsedAmount = Number(amount.replace(",", "."));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) errors.amount = "Enter an amount greater than 0";
    if (!category.trim()) errors.category = "Pick or type a category";
    // Keep the original time of day when editing, the current time when adding.
    const parsedDate = fromDateInput(date, transaction ? new Date(transaction.date) : new Date());
    if (!parsedDate) errors.date = "Use the format YYYY-MM-DD";
    if (note.length > 500) errors.note = "Keep the note under 500 characters";

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0 || !parsedDate) return null;
    return { amount: parsedAmount, type, category: category.trim(), note: note.trim(), date: parsedDate.toISOString() };
  };

  const handleSubmit = () => {
    const input = validate();
    if (!input) return;
    const options = { onSuccess: onClose };
    if (transaction) {
      update.mutate({ id: transaction._id, input }, options);
    } else {
      create.mutate(input, options);
    }
  };

  return (
    <FormModal
      visible={visible}
      title={isEditing ? "Edit transaction" : "Add transaction"}
      submitLabel={isEditing ? "Save" : "Add"}
      onSubmit={handleSubmit}
      onClose={onClose}
      submitting={mutation.isPending}
      error={mutation.error ? getErrorMessage(mutation.error) : null}
    >
      <SegmentedControl
        value={type}
        onChange={setType}
        options={[
          { value: "debit", label: "Expense", color: colors.expense },
          { value: "credit", label: "Income", color: colors.income },
        ]}
      />

      <TextField label="Amount" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" error={fieldErrors.amount} />

      <View style={styles.group}>
        <TextField label="Category" value={category} onChangeText={setCategory} placeholder="e.g. Groceries" error={fieldErrors.category} />
        {categories.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
            {categories.map((item) => (
              <Chip key={item._id} label={item.name} selected={item.name === category.trim()} onPress={() => setCategory(item.name)} />
            ))}
          </ScrollView>
        ) : null}
      </View>

      <View style={styles.group}>
        <TextField label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" autoCapitalize="none" error={fieldErrors.date} />
        <View style={styles.chips}>
          <Chip label="Today" selected={date === toDateInput(new Date())} onPress={() => setDate(toDateInput(new Date()))} />
          <Chip label="Yesterday" selected={date === toDateInput(daysAgo(1))} onPress={() => setDate(toDateInput(daysAgo(1)))} />
        </View>
      </View>

      <TextField label="Note (optional)" value={note} onChangeText={setNote} multiline placeholder="What was it for?" error={fieldErrors.note} />
    </FormModal>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  chips: { flexDirection: "row", gap: spacing.sm },
});
