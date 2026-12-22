import type { Category, TransactionType } from "@/types/api";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export const formatCurrency = (amount: number): string => currencyFormatter.format(amount);

/** "+₹100.00" for income, "−₹100.00" for expenses. */
export const formatSignedAmount = (amount: number, type: TransactionType): string =>
  `${type === "credit" ? "+" : "−"}${formatCurrency(amount)}`;

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/**
 * Transactions store a category name, but older ones may store a category id. Show the
 * matching category's name when there is one, otherwise the stored text as-is.
 */
export const categoryLabel = (value: string, categoriesById: Map<string, Category>): string =>
  categoriesById.get(value)?.name ?? value;
