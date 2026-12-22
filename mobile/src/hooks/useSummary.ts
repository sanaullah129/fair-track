import { useQuery } from "@tanstack/react-query";
import { summaryApi } from "@/api/summary";
import { queryKeys } from "./queryKeys";

/** Balance, income and expense totals for one profile. */
export const useSummary = (profileId: string | undefined) =>
  useQuery({
    queryKey: queryKeys.summary(profileId ?? ""),
    queryFn: () => summaryApi.get(profileId!),
    enabled: !!profileId,
  });
