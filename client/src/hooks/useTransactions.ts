import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { transactionApi } from "../api/transactions";
import type { TransactionResponse, TransactionRequest, TransactionTotals } from "../types/api";
import useAuthStore from "../stores/useAuthStore";
import { useState } from "react";

interface PaginationState {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

const DEFAULT_LIMIT = 10;
const EMPTY_TOTALS: TransactionTotals = { credit: 0, debit: 0 };

/**
 * One page of a profile's transactions plus credit/debit totals across every page.
 * Only `page` is local state; everything else is derived from the server response.
 */
export const useTransactionsByProfile = (profileId?: string, initialPage: number = 1, search = "") => {
  const { user } = useAuthStore();
  const [page, setPage] = useState(initialPage);
  const limit = DEFAULT_LIMIT;

  const query = useQuery({
    queryKey: ["transactions", user?.id, profileId, page, limit, search],
    queryFn: () => transactionApi.getByProfile(user!.id, profileId!, page, limit, search),
    enabled: !!user?.id && !!profileId,
    // Keep showing the current page while the next one loads, instead of a skeleton.
    placeholderData: keepPreviousData,
    gcTime: 0,
  });

  const pagination: PaginationState = query.data?.pagination ?? { page, limit, total: 0, pages: 0 };

  return {
    data: query.data?.transactions || [],
    totals: query.data?.totals ?? EMPTY_TOTALS,
    pagination,
    isLoading: query.isLoading,
    error: query.error,
    setPage,
  };
};

export const useTransaction = (id: string) => {
  return useQuery({
    queryKey: ["transaction", id],
    queryFn: () => transactionApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: (data: TransactionRequest) => transactionApi.create(data),
    onSuccess: (data: TransactionResponse) => {
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
      if (data?.profileId) {
        queryClient.invalidateQueries({ queryKey: ["summary", data.profileId] });
      }
    },
    onError: (error: Error) => {
      console.error("Create transaction error:", error);
    },
  });
};

export const useUpdateTransaction = (profileId?: string) => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const mutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TransactionRequest> }) =>
      transactionApi.update(id, data),
    onSuccess: (data: TransactionResponse) => {
      queryClient.invalidateQueries({ queryKey: ["transaction", data._id] });
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
      const summaryProfileId = profileId || data.profileId;
      if (summaryProfileId) {
        queryClient.invalidateQueries({ queryKey: ["summary", summaryProfileId] });
      }
    },
    onError: (error: Error) => {
      console.error("Update transaction error:", error);
    },
  });

  return {
    updateTransaction: mutation.mutate,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
};

export const useDeleteTransaction = (profileId?: string) => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const mutation = useMutation({
    mutationFn: (id: string) => transactionApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
      if (profileId) {
        queryClient.invalidateQueries({ queryKey: ["summary", profileId] });
      }
    },
    onError: (error: Error) => {
      console.error("Delete transaction error:", error);
    },
  });

  return {
    deleteTransaction: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
};
