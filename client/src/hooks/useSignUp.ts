import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/auth";
import type { SignUpRequest } from "../types/api";

// Sign-up returns no token, so nothing is stored here; the user signs in afterwards.
export const useSignUp = () => {
  return useMutation({
    mutationFn: (data: SignUpRequest) => authApi.signUp(data),
    onError: (error: Error) => {
      console.error("Sign up error:", error);
    },
  });
};
