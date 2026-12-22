import type { Profile } from "@/types/api";

/**
 * Every account has a default "Self" profile. The server refuses to rename, deactivate or
 * delete it (deleted profiles move their transactions into it), so the UI hides those actions.
 */
export const DEFAULT_PROFILE_NAME = "Self";

export const isDefaultProfile = (profile: Pick<Profile, "name">): boolean => profile.name === DEFAULT_PROFILE_NAME;
