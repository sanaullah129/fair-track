import { API_CONFIG } from "./config";
import useAuthStore from "../stores/useAuthStore";

export interface ApiError {
  message: string;
  status: number;
  data?: unknown;
}

export class ApiErrorClass extends Error implements ApiError {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = "ApiError";
  }
}

/** True when `error` came from the API (has an HTTP status; 0 means network failure). */
export const isApiError = (error: unknown): error is ApiErrorClass => error instanceof ApiErrorClass;

/** Human-readable message for anything thrown by an API call or mutation. */
export const getErrorMessage = (error: unknown, fallback = "Something went wrong"): string =>
  error instanceof Error && error.message ? error.message : fallback;

type QueryParamValue = string | number | boolean | null | undefined;

interface FetchOptions extends RequestInit {
  params?: Record<string, QueryParamValue>;
}

const messageFrom = (data: unknown): string | undefined =>
  typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
    ? data.message
    : undefined;

// Note: requests include credentials (cookies) via fetch option `credentials: "include"`

export async function fetchAPI<T = unknown>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { params, ...requestOptions } = options;

  // Build URL with query params
  let url = `${API_CONFIG.baseURL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  // Build headers
  const token = useAuthStore.getState().token;
  const headers: HeadersInit = {
    ...API_CONFIG.headers,
    ...(requestOptions.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  try {
    const response = await fetch(url, {
      ...requestOptions,
      headers,
      credentials: "include", // Include cookies in request
    });

    // Handle response
    let data: unknown;
    const contentType = response.headers.get("content-type");
    if (contentType?.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      throw new ApiErrorClass(messageFrom(data) || `HTTP ${response.status}`, response.status, data);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiErrorClass) {
      throw error;
    }

    if (error instanceof TypeError) {
      throw new ApiErrorClass("Network error. Please check your connection.", 0, error);
    }

    throw new ApiErrorClass(
      error instanceof Error ? error.message : "Unknown error occurred",
      0,
      error
    );
  }
}

const withBody = (body: unknown) => (body !== undefined ? JSON.stringify(body) : undefined);

export const apiClient = {
  get: <T = unknown>(endpoint: string, options?: FetchOptions) =>
    fetchAPI<T>(endpoint, { ...options, method: "GET" }),

  post: <T = unknown>(endpoint: string, body?: unknown, options?: FetchOptions) =>
    fetchAPI<T>(endpoint, { ...options, method: "POST", body: withBody(body) }),

  put: <T = unknown>(endpoint: string, body?: unknown, options?: FetchOptions) =>
    fetchAPI<T>(endpoint, { ...options, method: "PUT", body: withBody(body) }),

  patch: <T = unknown>(endpoint: string, body?: unknown, options?: FetchOptions) =>
    fetchAPI<T>(endpoint, { ...options, method: "PATCH", body: withBody(body) }),

  delete: <T = unknown>(endpoint: string, options?: FetchOptions) =>
    fetchAPI<T>(endpoint, { ...options, method: "DELETE" }),
};
