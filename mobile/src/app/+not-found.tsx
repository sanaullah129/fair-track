import { Link, Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { EmptyState } from "@/components/ui";
import { colors, spacing } from "@/theme";

/** Shown for any URL that matches no file in src/app (mostly relevant on web / deep links). */
export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Not found" }} />
      <View style={styles.container}>
        <EmptyState icon="help-circle-outline" title="This screen does not exist" />
        <Link href="/" style={styles.link}>
          Go to the home screen
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingBottom: spacing.xxl, alignItems: "center" },
  link: { color: colors.primary, fontWeight: "600" },
});
