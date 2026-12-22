import { apiClient } from "./client";
import type { CategoryRequest, CategoryResponse } from "../types/api";

// The server wraps single resources as { message, category }; unwrap here so hooks get the model.
type CategoryEnvelope = { message: string; category: CategoryResponse };

export const categoryApi = {
  create: async (data: CategoryRequest): Promise<CategoryResponse> => {
    const response = await apiClient.post<CategoryEnvelope>("/category", data);
    return response.category;
  },

  getById: async (id: string): Promise<CategoryResponse> => {
    const response = await apiClient.get<CategoryEnvelope>(`/category/${id}`);
    return response.category;
  },

  getByUser: async (userId: string): Promise<CategoryResponse[]> => {
    const response = await apiClient.get<{ message: string; categories: CategoryResponse[] }>(`/category/user/${userId}`);
    return response.categories;
  },

  update: async (id: string, data: Partial<CategoryRequest>): Promise<CategoryResponse> => {
    const response = await apiClient.put<CategoryEnvelope>(`/category/${id}`, data);
    return response.category;
  },

  delete: async (id: string): Promise<void> => {
    return apiClient.delete(`/category/${id}`);
  },
};
