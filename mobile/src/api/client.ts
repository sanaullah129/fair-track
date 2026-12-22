import { API_URL } from "@/config/env";

/**
 * The one place that talks HTTP. Every request in the app goes through `apiRequest`, so this
 * is the best spot for a breakpoint or a console.log when debugging network problems.
 *
 * It adds the JSON headers and the signed-in user's token, turns error responses into
 * `ApiError`, and tells the session layer when the server says the token is no longer valid.
 */

export class ApiError extends Error {
  /** HTTP status; 0 means the request never reached the server (offline, wrong address). */
  readonly status: number;
  readonly data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

export const getErrorMessage = (error: unknown, fallback = "Something went wrong"): string =>
  error instanceof Error && error.message ? error.message : fallback;

// The session layer (auth/SessionProvider) plugs these in at startup. Keeping them as
// injectable callbacks avoids an import cycle between the API and React state.
let getToken: () => string | null = () => null;
let onUnauthorized: () => void = () => {};

export const configureApiClient = (options: {
  getToken: () => string | null;
  onUnauthorized: () => void;
}): void => {
  getToken = options.getToken;
  onUnauthorized = options.onUnauthorized;
};

type QueryValue = string | number | boolean | undefined;

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
}

const buildUrl = (path: string, query?: Record<string, QueryValue>): string => {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.append(key, String(value));
  });
  const search = params.toString();
  return `${API_URL}${path}${search ? `?${search}` : ""}`;
};

const messageFrom = (data: unknown): string | undefined =>
  typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
    ? data.message
    : undefined;

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query } = options;
  const url = buildUrl(path, query);
  const token = getToken();
  const startedAt = Date.now();

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (cause) {
    if (__DEV__) console.warn(`[api] ${method} ${url} -> network error`, cause);
    throw new ApiError(
      `Cannot reach the server at ${API_URL}. Check that it is running and reachable from this device.`,
      0,
      cause
    );
  }

  const data: unknown = await response.json().catch(() => null);

  if (__DEV__) {
    console.log(`[api] ${method} ${path} -> ${response.status} (${Date.now() - startedAt} ms)`);
  }

  if (!response.ok) {
    // A 401 on a request that carried a token means the session expired or was revoked.
    if (response.status === 401 && token) {
      onUnauthorized();
    }
    throw new ApiError(messageFrom(data) ?? `Request failed (${response.status})`, response.status, data);
  }

  return data as T;
}
