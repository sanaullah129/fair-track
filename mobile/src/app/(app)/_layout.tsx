/**
 * Signed-in area: a bottom tab bar with four screens. Each Tabs.Screen `name` matches a file
 * in this folder (index.tsx, summary.tsx, profiles.tsx, categories.tsx).
 */
import { Tabs } from "expo-router";
import type { ColorValue } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSession } from "@/auth/SessionProvider";
import { IconButton } from "@/components/ui";
import { SelectedProfileProvider } from "@/hooks/useSelectedProfile";
import { colors } from "@/theme";
import { confirm } from "@/utils/confirm";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcon =
  (name: IconName) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} size={size} color={typeof color === "string" ? color : undefined} />
  );

function SignOutButton() {
  const { signOut } = useSession();
  const handlePress = async () => {
    if (await confirm("Sign out", "You will need to sign in again to see your data.", "Sign out")) {
      await signOut();
    }
  };
  return <IconButton icon="log-out-outline" label="Sign out" color={colors.text} onPress={handlePress} />;
}

export default function AppTabsLayout() {
  return (
    <SelectedProfileProvider>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { color: colors.text },
          headerRight: () => <SignOutButton />,
          headerRightContainerStyle: { paddingRight: 12 },
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Transactions", tabBarIcon: tabIcon("swap-vertical") }} />
        <Tabs.Screen name="summary" options={{ title: "Summary", tabBarIcon: tabIcon("pie-chart-outline") }} />
        <Tabs.Screen name="profiles" options={{ title: "Profiles", tabBarIcon: tabIcon("people-outline") }} />
        <Tabs.Screen name="categories" options={{ title: "Categories", tabBarIcon: tabIcon("pricetags-outline") }} />
      </Tabs>
    </SelectedProfileProvider>
  );
}
