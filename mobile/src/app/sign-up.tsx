import { useState } from "react";
import { Link } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { getErrorMessage } from "@/api/client";
import { useSession } from "@/auth/SessionProvider";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button, TextField } from "@/components/ui";
import { colors, fontSize } from "@/theme";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Route: /sign-up. Creates the account, then signs straight in. */
export default function SignUpScreen() {
  const { signUp } = useSession();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Same rules as the server (server/src/middlewares/User/validations.ts), checked here first
  // so the user gets instant feedback.
  const validate = () => {
    const errors: Record<string, string> = {};
    if (username.trim().length < 3) errors.username = "At least 3 characters";
    if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Enter a valid email";
    if (password.length < 6) errors.password = "At least 6 characters";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setError(null);
    try {
      await signUp(username, email, password);
    } catch (err) {
      setError(getErrorMessage(err, "Could not create the account"));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Track spending across people and trips." error={error}>
      <TextField label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" autoComplete="username" error={fieldErrors.username} />
      <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" error={fieldErrors.email} />
      <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" error={fieldErrors.password} />
      <Button label="Create account" onPress={handleSubmit} loading={submitting} />
      <Text style={styles.footer}>
        Already have an account?{" "}
        <Link href="/sign-in" replace style={styles.link}>
          Sign in
        </Link>
      </Text>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  footer: { textAlign: "center", color: colors.textMuted, fontSize: fontSize.body },
  link: { color: colors.primary, fontWeight: "600" },
});
