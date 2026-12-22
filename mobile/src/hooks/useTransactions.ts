import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { transactionsApi } from "@/api/transactions";
import { useCurrentUser } from "@/auth/SessionProvider";
import type { TransactionInput } from "@/types/api";
import { queryKeys } from "./queryKeys";

const PAGE_SIZE = 20;

/**
 * A profile's transactions as an endless list: the first page loads immediately and
 * `fetchNextPage()` (called when the list is scrolled to the end) loads the next one.
 * Totals come from the server and cover every matching transaction, not just loaded pages.
 */
export const useTransactionList = (profileId: string | undefined, search: string) => {
  const user = useCurrentUser();

  const query = useInfiniteQuery({
    queryKey: queryKeys.transactions(profileId ?? "", search),
    queryFn: ({ pageParam }) =>
      transactionsApi.page({ userId: user._id, profileId: profileId!, page: pageParam, limit: PAGE_SIZE, search }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.pages ? lastPage.pagination.page + 1 : undefined,
    enabled: !!profileId,
  });

  return {
    ...query,
    transactions: query.data?.pages.flatMap((page) => page.transactions) ?? [],
    totals: query.data?.pages[0]?.totals ?? { credit: 0, debit: 0 },
    total: query.data?.pages[0]?.pagination.total ?? 0,
  };
};

/** The latest few transactions (Summary tab). */
export const useRecentTransactions = (profileId: string | undefined, limit = 10) => {
  const user = useCurrentUser();
  return useQuery({
    queryKey: queryKeys.recentTransactions(profileId ?? ""),
    queryFn: async () =>
      (await transactionsApi.page({ userId: user._id, profileId: profileId!, page: 1, limit })).transactions,
    enabled: !!profileId,
  });
};

/** Create / edit / delete. Each refreshes transaction lists and the profile's summary. */
export const useTransactionMutations = (profileId: string | undefined) => {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["transactions"] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.summary(profileId ?? "") }),
    ]);

  const create = useMutation({
    mutationFn: (input: TransactionInput) => transactionsApi.create(profileId!, input),
    onSuccess: refresh,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<TransactionInput> }) => transactionsApi.update(id, input),
    onSuccess: refresh,
  });

  const remove = useMutation({ mutationFn: transactionsApi.remove, onSuccess: refresh });

  return { create, update, remove };
};
