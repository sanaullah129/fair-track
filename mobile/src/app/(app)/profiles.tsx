import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { getErrorMessage } from "@/api/client";
import { ProfileFormModal } from "@/components/profiles/ProfileFormModal";
import { ProfileRow } from "@/components/profiles/ProfileRow";
import { EmptyState, ErrorState, Fab, LoadingView } from "@/components/ui";
import { useProfileMutations, useProfiles } from "@/hooks/useProfiles";
import { colors, fontSize, spacing } from "@/theme";
import type { Profile } from "@/types/api";
import { confirm, notify } from "@/utils/confirm";

/**
 * Route: /profiles. Profiles split transactions by person or purpose (e.g. "Self", "Trip").
 * Inactive profiles are hidden from the Transactions and Summary tabs but keep their data.
 */
export default function ProfilesScreen() {
  const profiles = useProfiles(); // all, including inactive
  const { update, remove } = useProfileMutations();
  const [form, setForm] = useState<{ open: boolean; profile: Profile | null; key: number }>({ open: false, profile: null, key: 0 });
  const [busyId, setBusyId] = useState<string | null>(null);

  const openForm = (profile: Profile | null) => setForm((prev) => ({ open: true, profile, key: prev.key + 1 }));

  const handleToggle = (profile: Profile, isActive: boolean) => {
    setBusyId(profile._id);
    update.mutate(
      { id: profile._id, changes: { isActive } },
      {
        onError: (error) => notify("Could not update profile", getErrorMessage(error)),
        onSettled: () => setBusyId(null),
      }
    );
  };

  const handleDelete = async (profile: Profile) => {
    const ok = await confirm("Delete profile", `"${profile.name}" will be deleted and its transactions moved to Self.`);
    if (!ok) return;
    setBusyId(profile._id);
    remove.mutate(profile._id, {
      onError: (error) => notify("Could not delete profile", getErrorMessage(error)),
      onSettled: () => setBusyId(null),
    });
  };

  if (profiles.isLoading) return <LoadingView />;
  if (profiles.error) return <ErrorState message={getErrorMessage(profiles.error)} onRetry={profiles.refetch} />;

  return (
    <View style={styles.screen}>
      <FlatList
        data={profiles.data ?? []}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={<Text style={styles.hint}>Switch a profile off to hide it without losing its transactions.</Text>}
        renderItem={({ item }) => (
          <ProfileRow profile={item} onToggleActive={handleToggle} onEdit={openForm} onDelete={handleDelete} busy={busyId === item._id} />
        )}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={<EmptyState title="No profiles" />}
        contentContainerStyle={styles.listContent}
        refreshing={profiles.isRefetching}
        onRefresh={() => void profiles.refetch()}
      />
      <Fab label="Add profile" onPress={() => openForm(null)} />
      <ProfileFormModal key={form.key} visible={form.open} profile={form.profile} onClose={() => setForm((prev) => ({ ...prev, open: false }))} />
    </View>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  hint: { padding: spacing.lg, color: colors.textMuted, fontSize: fontSize.caption + 1 },
  listContent: { paddingBottom: 96 },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
});
