import { QueryClient } from "@tanstack/react-query";
import { isApiError } from "@/api/client";

/**
 * TanStack Query caches server data and refetches it when needed. All screens share this
 * one client (provided in app/_layout.tsx).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // 4xx answers (not found, forbidden, invalid) will not change on retry.
      retry: (failureCount, error) => {
        if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
        return failureCount < 2;
      },
    },
  },
});
