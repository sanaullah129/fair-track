import { useState } from "react";
import { Link } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { getErrorMessage } from "@/api/client";
import { useSession } from "@/auth/SessionProvider";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button, TextField } from "@/components/ui";
import { colors, fontSize } from "@/theme";

/** Route: /sign-in. Only reachable while signed out (see app/_layout.tsx). */
export default function SignInScreen() {
  const { signIn } = useSession();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!usernameOrEmail.trim() || password.length < 6) {
      setError("Enter your username or email and a password of at least 6 characters.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await signIn(usernameOrEmail, password);
      // No navigate() needed: the session change swaps the available screens.
    } catch (err) {
      setError(getErrorMessage(err, "Sign in failed"));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to see your transactions." error={error}>
      <TextField
        label="Username or email"
        value={usernameOrEmail}
        onChangeText={setUsernameOrEmail}
        autoCapitalize="none"
        autoComplete="username"
        textContentType="username"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={handleSubmit}
      />
      <Button label="Sign in" onPress={handleSubmit} loading={submitting} />
      <Text style={styles.footer}>
        New here?{" "}
        <Link href="/sign-up" replace style={styles.link}>
          Create an account
        </Link>
      </Text>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  footer: { textAlign: "center", color: colors.textMuted, fontSize: fontSize.body },
  link: { color: colors.primary, fontWeight: "600" },
});
