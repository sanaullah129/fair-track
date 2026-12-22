import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profilesApi } from "@/api/profiles";
import { useCurrentUser } from "@/auth/SessionProvider";
import { queryKeys } from "./queryKeys";

/** The signed-in user's profiles. activeOnly=true hides deactivated ones. */
export const useProfiles = (activeOnly?: boolean) => {
  const user = useCurrentUser();
  return useQuery({
    queryKey: queryKeys.profiles(user._id, activeOnly),
    queryFn: () => profilesApi.list(user._id, activeOnly),
  });
};

/** Create / rename / (de)activate / delete. Each refreshes every profile list on success. */
export const useProfileMutations = () => {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["profiles"] });

  const create = useMutation({ mutationFn: profilesApi.create, onSuccess: refresh });

  const update = useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: { name?: string; isActive?: boolean } }) =>
      profilesApi.update(id, changes),
    onSuccess: refresh,
  });

  const remove = useMutation({
    mutationFn: profilesApi.remove,
    onSuccess: async () => {
      // Deleting moves its transactions to "Self", so lists and totals change too.
      await Promise.all([
        refresh(),
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["summary"] }),
      ]);
    },
  });

  return { create, update, remove };
};
