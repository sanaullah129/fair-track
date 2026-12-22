import { apiRequest } from "./client";
import type { Summary } from "@/types/api";

export const summaryApi = {
  get: async (profileId: string) => {
    const data = await apiRequest<{ summary: Summary }>(`/summary/${profileId}`);
    return data.summary;
  },
};
