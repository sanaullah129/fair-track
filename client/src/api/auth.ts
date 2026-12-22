import { apiClient } from "./client";
import type { SignUpRequest, LoginRequest, AuthResponse, SignUpResponse } from "../types/api";

export const authApi = {
  signUp: async (data: SignUpRequest): Promise<SignUpResponse> => {
    return apiClient.post<SignUpResponse>("/user/sign-up", data);
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    return apiClient.post<AuthResponse>("/user/login", data);
  },

  logout: async (): Promise<void> => {
    return apiClient.post("/user/logout");
  },
};
