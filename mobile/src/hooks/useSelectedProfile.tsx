import { createContext, useContext, useState, type ReactNode } from "react";
import type { Profile } from "@/types/api";
import { useProfiles } from "./useProfiles";

/**
 * Which profile the Transactions and Summary tabs are showing. Kept in a context so switching
 * profile on one tab also switches it on the other. Provided in app/(app)/_layout.tsx.
 */
interface SelectedProfileContextValue {
  selectedId: string | null;
  setSelectedId: (id: string) => void;
}

const SelectedProfileContext = createContext<SelectedProfileContextValue | null>(null);

export function SelectedProfileProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <SelectedProfileContext.Provider value={{ selectedId, setSelectedId }}>{children}</SelectedProfileContext.Provider>
  );
}

/**
 * Active profiles plus the selected one. Falls back to the first profile ("Self") when
 * nothing is selected yet or the selected profile was deactivated or deleted.
 */
export const useSelectedProfile = () => {
  const context = useContext(SelectedProfileContext);
  if (!context) throw new Error("useSelectedProfile must be used inside <SelectedProfileProvider>");

  const profilesQuery = useProfiles(true);
  const profiles: Profile[] = profilesQuery.data ?? [];
  const selected = profiles.find((profile) => profile._id === context.selectedId) ?? profiles[0];

  return {
    profiles,
    selected,
    select: context.setSelectedId,
    isLoading: profilesQuery.isLoading,
    error: profilesQuery.error,
    refetch: profilesQuery.refetch,
  };
};
