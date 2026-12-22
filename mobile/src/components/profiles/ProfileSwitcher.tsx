import { ScrollView, StyleSheet } from "react-native";
import { Chip } from "@/components/ui";
import { spacing } from "@/theme";
import type { Profile } from "@/types/api";

/** Horizontal row of profile chips; tapping one selects it. */
export function ProfileSwitcher({ profiles, selectedId, onSelect }: { profiles: Profile[]; selectedId?: string; onSelect: (id: string) => void }) {
  if (profiles.length <= 1) return null; // nothing to switch between

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {profiles.map((profile) => (
        <Chip key={profile._id} label={profile.name} selected={profile._id === selectedId} onPress={() => onSelect(profile._id)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.xs },
});
