/**
 * Design tokens shared by every component. Change a colour or spacing here and the whole
 * app follows; components should not hard-code these values.
 */
export const colors = {
  primary: "#2563EB",
  primaryMuted: "#DBEAFE",
  income: "#16A34A",
  incomeMuted: "#DCFCE7",
  expense: "#DC2626",
  expenseMuted: "#FEE2E2",
  text: "#0F172A",
  textMuted: "#64748B",
  border: "#E2E8F0",
  background: "#F8FAFC",
  surface: "#FFFFFF",
  overlay: "rgba(15, 23, 42, 0.45)",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const fontSize = {
  caption: 12,
  body: 15,
  title: 18,
  heading: 24,
  display: 34,
} as const;
