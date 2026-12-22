import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { categoryApi } from "../api/categories";
import type { CategoryRequest, CategoryResponse } from "../types/api";
import useAuthStore from "../stores/useAuthStore";

export const useCategories = () => {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ["categories", user?.id],
    queryFn: () => categoryApi.getByUser(user!.id),
    enabled: !!user?.id,
    gcTime: 0,
  });
};

export const useCategory = (id: string) => {
  return useQuery({
    queryKey: ["category", id],
    queryFn: () => categoryApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: (data: CategoryRequest) => categoryApi.create(data),
    onSuccess: () => {
      // Invalidate categories list query
      queryClient.invalidateQueries({ queryKey: ["categories", user?.id] });
    },
    onError: (error: Error) => {
      console.error("Create category error:", error);
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CategoryRequest> }) =>
      categoryApi.update(id, data),
    onSuccess: (data: CategoryResponse) => {
      // Invalidate both the specific category and categories list
      queryClient.invalidateQueries({ queryKey: ["category", data._id] });
      queryClient.invalidateQueries({ queryKey: ["categories", user?.id] });
    },
    onError: (error: Error) => {
      console.error("Update category error:", error);
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => categoryApi.delete(id),
    onSuccess: () => {
      // Invalidate categories list query
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (error: Error) => {
      console.error("Delete category error:", error);
    },
  });
};
