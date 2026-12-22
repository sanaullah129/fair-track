import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/api/auth";
import { configureApiClient } from "@/api/client";
import type { Session, User } from "@/types/api";
import { clearSession, loadSession, saveSession } from "./sessionStorage";

/**
 * Who is signed in, for the whole app.
 *
 * status:
 *   "loading"   - reading the saved session on launch (show a spinner, not the login screen)
 *   "signedIn"  - `session` holds the token and user
 *   "signedOut" - show sign-in / sign-up
 *
 * The root layout (app/_layout.tsx) reads `status` to decide which screens exist.
 */
type SessionStatus = "loading" | "signedIn" | "signedOut";

interface SessionContextValue {
  status: SessionStatus;
  user: User | null;
  signIn: (usernameOrEmail: string, password: string) => Promise<void>;
  signUp: (username: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<SessionStatus>("loading");

  // The API client reads the token synchronously on every request. The ref is updated in the
  // same place as the state, so a request fired right after sign-in already has the token.
  const sessionRef = useRef<Session | null>(null);

  const applySession = useCallback((next: Session | null) => {
    sessionRef.current = next;
    setSession(next);
    setStatus(next ? "signedIn" : "signedOut");
  }, []);

  const signOut = useCallback(async () => {
    applySession(null);
    queryClient.clear(); // drop the previous user's cached data
    await clearSession();
  }, [applySession, queryClient]);

  useEffect(() => {
    configureApiClient({
      getToken: () => sessionRef.current?.token ?? null,
      onUnauthorized: () => {
        if (__DEV__) console.log("[session] token rejected by server, signing out");
        void signOut();
      },
    });
  }, [signOut]);

  // Restore the saved session once, on launch.
  useEffect(() => {
    let cancelled = false;
    loadSession().then((saved) => {
      if (!cancelled) applySession(saved);
    });
    return () => {
      cancelled = true;
    };
  }, [applySession]);

  const signIn = useCallback(async (usernameOrEmail: string, password: string) => {
    const { token, user } = await authApi.signIn(usernameOrEmail.trim(), password);
    const next: Session = { token, user: { _id: user._id, username: user.username, email: user.email } };
    await saveSession(next);
    applySession(next);
  }, [applySession]);

  // The sign-up endpoint returns no token, so sign in right after creating the account.
  const signUp = useCallback(
    async (username: string, email: string, password: string) => {
      await authApi.signUp(username.trim(), email.trim(), password);
      await signIn(username, password);
    },
    [signIn]
  );

  const value = useMemo<SessionContextValue>(
    () => ({ status, user: session?.user ?? null, signIn, signUp, signOut }),
    [status, session, signIn, signUp, signOut]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useSession = (): SessionContextValue => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used inside <SessionProvider> (see app/_layout.tsx)");
  }
  return context;
};

/** For screens that only render when signed in (everything under app/(app)). */
export const useCurrentUser = (): User => {
  const { user } = useSession();
  if (!user) {
    throw new Error("useCurrentUser called while signed out");
  }
  return user;
};
