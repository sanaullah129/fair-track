import { useState } from "react";
import { FormModal, TextField } from "@/components/ui";
import { getErrorMessage } from "@/api/client";
import { useProfileMutations } from "@/hooks/useProfiles";
import type { Profile } from "@/types/api";

/** Create a profile, or rename one when `profile` is given. Remounted (new key) per open. */
export function ProfileFormModal({ visible, profile, onClose }: { visible: boolean; profile?: Profile | null; onClose: () => void }) {
  const { create, update } = useProfileMutations();
  const [name, setName] = useState(profile?.name ?? "");
  const [nameError, setNameError] = useState<string>();
  const mutation = profile ? update : create;

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      setNameError("Use 2 to 100 characters");
      return;
    }
    if (profile) {
      update.mutate({ id: profile._id, changes: { name: trimmed } }, { onSuccess: onClose });
    } else {
      create.mutate(trimmed, { onSuccess: onClose });
    }
  };

  return (
    <FormModal
      visible={visible}
      title={profile ? "Rename profile" : "New profile"}
      submitLabel={profile ? "Save" : "Create"}
      onSubmit={handleSubmit}
      onClose={onClose}
      submitting={mutation.isPending}
      error={mutation.error ? getErrorMessage(mutation.error) : null}
    >
      <TextField label="Name" value={name} onChangeText={setName} placeholder="e.g. Home, Trip to Goa" autoFocus error={nameError} />
    </FormModal>
  );
}
