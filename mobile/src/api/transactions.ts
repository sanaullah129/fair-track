import { apiRequest } from "./client";
import type { Transaction, TransactionInput, TransactionPage } from "@/types/api";

export const transactionsApi = {
  page: async (params: { userId: string; profileId: string; page: number; limit: number; search?: string }) => {
    const { userId, profileId, page, limit, search } = params;
    const data = await apiRequest<TransactionPage>(`/transaction/user/${userId}/${profileId}`, {
      query: { page, limit, search: search?.trim() || undefined },
    });
    return {
      transactions: data.transactions ?? [],
      totals: data.totals ?? { credit: 0, debit: 0 },
      pagination: data.pagination,
    } satisfies TransactionPage;
  },

  create: async (profileId: string, input: TransactionInput) => {
    const data = await apiRequest<{ transaction: Transaction }>("/transaction", {
      method: "POST",
      body: { ...input, profileId },
    });
    return data.transaction;
  },

  update: async (id: string, input: Partial<TransactionInput>) => {
    const data = await apiRequest<{ transaction: Transaction }>(`/transaction/${id}`, { method: "PUT", body: input });
    return data.transaction;
  },

  remove: (id: string) => apiRequest<{ message: string }>(`/transaction/${id}`, { method: "DELETE" }),
};
