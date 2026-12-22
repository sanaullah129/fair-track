import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { categoriesApi, type CategoryInput } from "@/api/categories";
import { useCurrentUser } from "@/auth/SessionProvider";
import type { Category } from "@/types/api";
import { queryKeys } from "./queryKeys";

export const useCategories = () => {
  const user = useCurrentUser();
  return useQuery({
    queryKey: queryKeys.categories(user._id),
    queryFn: () => categoriesApi.list(user._id),
  });
};

/** Categories keyed by id, for turning stored category ids into names. */
export const useCategoriesById = (): Map<string, Category> => {
  const { data } = useCategories();
  return useMemo(() => new Map((data ?? []).map((category) => [category._id, category])), [data]);
};

export const useCategoryMutations = () => {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["categories"] });

  const create = useMutation({ mutationFn: categoriesApi.create, onSuccess: refresh });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CategoryInput> }) => categoriesApi.update(id, input),
    onSuccess: refresh,
  });

  const remove = useMutation({ mutationFn: categoriesApi.remove, onSuccess: refresh });

  return { create, update, remove };
};
