import { apiRequest } from "./client";
import type { Category } from "@/types/api";

export interface CategoryInput {
  name: string;
  /** Empty string clears the description. */
  description: string;
}

export const categoriesApi = {
  list: async (userId: string) => {
    const data = await apiRequest<{ categories: Category[] }>(`/category/user/${userId}`);
    return data.categories;
  },

  create: async (input: CategoryInput) => {
    const data = await apiRequest<{ category: Category }>("/category", { method: "POST", body: input });
    return data.category;
  },

  update: async (id: string, input: Partial<CategoryInput>) => {
    const data = await apiRequest<{ category: Category }>(`/category/${id}`, { method: "PUT", body: input });
    return data.category;
  },

  remove: (id: string) => apiRequest<{ message: string }>(`/category/${id}`, { method: "DELETE" }),
};
