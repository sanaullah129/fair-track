/**
 * Every cache key in one place. A key identifies a piece of cached server data; invalidating
 * a key (or a prefix of it) makes the screens using it refetch.
 *
 * Example: invalidating ["transactions"] refreshes every transaction list for every profile.
 */
export const queryKeys = {
  profiles: (userId: string, activeOnly?: boolean) => ["profiles", userId, activeOnly ?? "all"] as const,
  categories: (userId: string) => ["categories", userId] as const,
  transactions: (profileId: string, search: string) => ["transactions", profileId, search] as const,
  recentTransactions: (profileId: string) => ["transactions", profileId, "recent"] as const,
  summary: (profileId: string) => ["summary", profileId] as const,
};
