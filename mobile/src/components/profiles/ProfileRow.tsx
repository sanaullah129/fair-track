import { StyleSheet, Switch, Text, View } from "react-native";
import { IconButton } from "@/components/ui";
import { colors, fontSize, spacing } from "@/theme";
import type { Profile } from "@/types/api";
import { formatDate } from "@/utils/format";
import { isDefaultProfile } from "./profileRules";

interface ProfileRowProps {
  profile: Profile;
  onToggleActive: (profile: Profile, isActive: boolean) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (profile: Profile) => void;
  busy?: boolean;
}

export function ProfileRow({ profile, onToggleActive, onEdit, onDelete, busy = false }: ProfileRowProps) {
  const locked = isDefaultProfile(profile);

  return (
    <View style={styles.row}>
      <View style={styles.details}>
        <Text style={styles.name}>
          {profile.name}
          {locked ? <Text style={styles.tag}>  Default</Text> : null}
          {!profile.isActive ? <Text style={styles.tag}>  Inactive</Text> : null}
        </Text>
        <Text style={styles.meta}>Created {formatDate(profile.createdAt)}</Text>
      </View>
      <Switch
        value={profile.isActive}
        onValueChange={(value) => onToggleActive(profile, value)}
        disabled={locked || busy}
        accessibilityLabel={profile.isActive ? "Deactivate profile" : "Activate profile"}
        trackColor={{ true: colors.primary, false: colors.border }}
      />
      <IconButton icon="create-outline" label="Rename profile" onPress={() => onEdit(profile)} disabled={locked || busy} />
      <IconButton icon="trash-outline" label="Delete profile" color={colors.expense} onPress={() => onDelete(profile)} disabled={locked || busy} />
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
  tag: { fontSize: fontSize.caption, fontWeight: "500", color: colors.textMuted },
  meta: { fontSize: fontSize.caption, color: colors.textMuted },
});
