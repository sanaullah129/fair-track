import { apiClient } from "./client";
import type { ProfileModel } from "../types/api";

// The server wraps single resources as { message, profile }; unwrap here so hooks get the model.
type ProfileEnvelope = { message: string; profile: ProfileModel };

export const profileApi = {
  create: async (data: Partial<ProfileModel>): Promise<ProfileModel> => {
    const response = await apiClient.post<ProfileEnvelope>(`/profile`, data);
    return response.profile;
  },

  getByUser: async (userId: string, fetchActive?: boolean) => {
    const url = fetchActive !== undefined
      ? `/profile/user/${userId}/${fetchActive}`
      : `/profile/user/${userId}`;
    const response = await apiClient.get<{ message: string; profiles: ProfileModel[] }>(url);
    return response.profiles;
  },

  getById: async (id: string): Promise<ProfileModel> => {
    const response = await apiClient.get<ProfileEnvelope>(`/profile/${id}`);
    return response.profile;
  },

  update: async (id: string, data: Partial<ProfileModel>): Promise<ProfileModel> => {
    const response = await apiClient.put<ProfileEnvelope>(`/profile/${id}`, data);
    return response.profile;
  },

  delete: async (id: string) => {
    return apiClient.delete<{ message: string }>(`/profile/${id}`);
  },
};
