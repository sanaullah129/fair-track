/**
 * Shapes of the data the API sends and receives. They mirror the server's Mongoose models
 * (server/src/models) — keep the two in sync when a field changes.
 */

export interface User {
  _id: string;
  username: string;
  email: string;
}

/** What we keep on the device after signing in. */
export interface Session {
  token: string;
  user: User;
}

export interface Profile {
  _id: string;
  name: string;
  userId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
  userId: string;
}

export type TransactionType = "credit" | "debit";

export interface Transaction {
  _id: string;
  amount: number;
  date: string;
  note?: string;
  type: TransactionType;
  userId: string;
  profileId: string;
  /** A category name, or (older data) a category id. See `categoryLabel` in utils/format. */
  category: string;
}

export interface TransactionInput {
  amount: number;
  type: TransactionType;
  category: string;
  note?: string;
  /** ISO 8601 date-time. */
  date?: string;
}

export interface TransactionTotals {
  credit: number;
  debit: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface TransactionPage {
  transactions: Transaction[];
  /** Sums over every transaction that matches the search, not only this page. */
  totals: TransactionTotals;
  pagination: Pagination;
}

export interface Summary {
  profileId: string;
  currentBalance: number;
  totalIncome: number;
  totalExpense: number;
}
