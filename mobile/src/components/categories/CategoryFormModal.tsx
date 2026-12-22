import { useState } from "react";
import { FormModal, TextField } from "@/components/ui";
import { getErrorMessage } from "@/api/client";
import { useCategoryMutations } from "@/hooks/useCategories";
import type { Category } from "@/types/api";

/** Create a category, or edit one when `category` is given. Remounted (new key) per open. */
export function CategoryFormModal({ visible, category, onClose }: { visible: boolean; category?: Category | null; onClose: () => void }) {
  const { create, update } = useCategoryMutations();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [nameError, setNameError] = useState<string>();
  const mutation = category ? update : create;

  const handleSubmit = () => {
    const input = { name: name.trim(), description: description.trim() };
    if (input.name.length < 2 || input.name.length > 100) {
      setNameError("Use 2 to 100 characters");
      return;
    }
    if (category) {
      update.mutate({ id: category._id, input }, { onSuccess: onClose });
    } else {
      create.mutate(input, { onSuccess: onClose });
    }
  };

  return (
    <FormModal
      visible={visible}
      title={category ? "Edit category" : "New category"}
      submitLabel={category ? "Save" : "Create"}
      onSubmit={handleSubmit}
      onClose={onClose}
      submitting={mutation.isPending}
      error={mutation.error ? getErrorMessage(mutation.error) : null}
    >
      <TextField label="Name" value={name} onChangeText={setName} placeholder="e.g. Groceries" error={nameError} />
      <TextField label="Description (optional)" value={description} onChangeText={setDescription} multiline maxLength={500} />
    </FormModal>
  );
}
