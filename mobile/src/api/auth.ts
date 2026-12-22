import { apiRequest } from "./client";
import type { User } from "@/types/api";

export const authApi = {
  signIn: (usernameOrEmail: string, password: string) =>
    apiRequest<{ token: string; user: User }>("/user/login", {
      method: "POST",
      body: { usernameOrEmail, password, rememberMe: true },
    }),

  signUp: (username: string, email: string, password: string) =>
    apiRequest<{ user: User }>("/user/sign-up", {
      method: "POST",
      body: { username, email, password },
    }),
};
