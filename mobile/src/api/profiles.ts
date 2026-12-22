import { apiRequest } from "./client";
import type { Profile } from "@/types/api";

export const profilesApi = {
  /** `activeOnly` true: active profiles; undefined: all non-deleted profiles. */
  list: async (userId: string, activeOnly?: boolean) => {
    const path = activeOnly === undefined ? `/profile/user/${userId}` : `/profile/user/${userId}/${activeOnly}`;
    const data = await apiRequest<{ profiles: Profile[] }>(path);
    return data.profiles;
  },

  create: async (name: string) => {
    const data = await apiRequest<{ profile: Profile }>("/profile", { method: "POST", body: { name } });
    return data.profile;
  },

  update: async (id: string, changes: Partial<Pick<Profile, "name" | "isActive">>) => {
    const data = await apiRequest<{ profile: Profile }>(`/profile/${id}`, { method: "PUT", body: changes });
    return data.profile;
  },

  remove: (id: string) => apiRequest<{ message: string }>(`/profile/${id}`, { method: "DELETE" }),
};
