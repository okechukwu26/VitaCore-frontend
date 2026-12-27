import axios, { InternalAxiosRequestConfig, type AxiosError } from "axios";

import { env } from "@/lib/env";
import { useAuthStore } from "@/stores/auth-store";

export type ApiSuccessResponse<T> = {
  success: true;
  statusCode: number;
  message: string;
  data: T;
};

interface PersistedAuthState {
  state?: {
    accessToken?: string | null;
    refreshToken?: string | null;
    account?: { id?: string } | null;
    [key: string]: unknown;
  };
  version?: number;
}
export type ApiErrorResponse = {
  success?: false;
  statusCode?: number;

  response?: {
    data?: {
      message: string;
    };
  };
};
const AUTH_STORAGE_KEY = "vitalcore-auth";
const MAX_REFRESH_ATTEMPTS = 3;
const REFRESH_RETRY_DELAY_MS = 500;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class ApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}
function readAuthState(): PersistedAuthState | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PersistedAuthState;
  } catch {
    return null;
  }
}

export const apiClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});
type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };
let refreshPromise: Promise<string> | null = null;
const refreshClient = axios.create({ baseURL: env.apiUrl });
async function refreshAccessToken(): Promise<string> {
  const refreshToken = readAuthState()?.state?.refreshToken;
  if (!refreshToken) {
    throw new Error("No refresh token available");
  }

  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_REFRESH_ATTEMPTS; attempt++) {
    try {
      const { data } = await refreshClient.post<
        ApiSuccessResponse<{ accessToken: string; refreshToken?: string }>
      >(readAuthState()?.state?.account
        ? "/patient-auth/refresh"
        : "/auth/refresh", { refreshToken });

      const { accessToken, refreshToken: newRefreshToken } = data.data;
      useAuthStore.getState().setTokens(accessToken, newRefreshToken);
      writeTokens(accessToken, newRefreshToken);
      return accessToken;
    } catch (err) {
      lastError = err;

      // A rejected/expired refresh token won't succeed on retry — fail
      // fast instead of burning 3 attempts on a foregone conclusion.
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        throw err;
      }

      // Only retry (with a short backoff) on transient failures —
      // network errors or a 5xx from the auth service.
      if (attempt < MAX_REFRESH_ATTEMPTS) {
        await sleep(REFRESH_RETRY_DELAY_MS * attempt);
      }
    }
  }

  throw lastError;
}

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as {
          state?: { accessToken?: string | null };
        };

        const token = parsed.state?.accessToken;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {
        // Ignore malformed persisted auth state.
      }
    }
  }

  return config;
});
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableConfig | undefined;

    const status = error.response?.status;
    const resData = error.response?.data as
      | { message?: string; error?: string }
      | undefined;
    const errorMessage = String(
      resData?.message || resData?.error || "",
    ).toLowerCase();

    const isTrialExpiredError =
      status === 403 &&
      (errorMessage.includes("trial subscription has expired") ||
        errorMessage.includes("trial has expired") ||
        errorMessage.includes("subscription has been deactivated") ||
        errorMessage.includes("grace period has ended"));

    if (isTrialExpiredError && typeof window !== "undefined") {
      const isPatientSession = Boolean(
        useAuthStore.getState().account ||
          useAuthStore.getState().patient ||
          readAuthState()?.state?.account ||
          window.location.pathname.startsWith("/patient"),
      );

      // Only redirect if this is NOT a patient session and NOT already on /trial-expired or /subscription/callback
      if (
        !isPatientSession &&
        !window.location.pathname.startsWith("/trial-expired") &&
        !window.location.pathname.startsWith("/subscription/callback")
      ) {
        window.location.href = "/trial-expired";
        return Promise.reject(error);
      }
    }

    const isUnauthorized = status === 401;
    const reqUrl = originalRequest?.url ?? "";
    const isAuthAttempt =
      reqUrl.includes("/auth/refresh") ||
      reqUrl.includes("/auth/login") ||
      reqUrl.includes("/auth/identify") ||
      reqUrl.includes("/auth/mfa/options") ||
      reqUrl.includes("/patient-auth/refresh") ||
      reqUrl.includes("/patient-auth/login") ||
      reqUrl.includes("/patient-auth/identify");

    if (
      !isUnauthorized ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthAttempt
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });

      const newAccessToken = await refreshPromise;

      originalRequest.headers = originalRequest.headers ?? {};
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return apiClient(originalRequest);
    } catch (refreshError) {
      const isPatientSession = Boolean(
        useAuthStore.getState().account ||
        useAuthStore.getState().patient ||
        readAuthState()?.state?.account ||
        (typeof window !== "undefined" &&
          window.location.pathname.startsWith("/patient")),
      );

      useAuthStore.getState().clearAuth();

      if (typeof window !== "undefined") {
        window.location.href = isPatientSession
          ? "/login?tab=patient"
          : "/login?tab=staff";
      }

      return Promise.reject(refreshError);
    }
  },
);

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as ApiErrorResponse;
    return axiosError.response?.data?.message ?? fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
function writeTokens(accessToken: string, refreshToken?: string): void {
  if (typeof window === "undefined") return;
  const current = readAuthState();
  const next: PersistedAuthState = {
    ...current,
    state: {
      ...current?.state,
      accessToken,
      ...(refreshToken !== undefined && { refreshToken }),
    },
  };
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
}
function clearAuthState(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export async function unwrapApiResponse<T>(
  promise: Promise<{ data: ApiSuccessResponse<T> }>,
): Promise<T> {
  const { data } = await promise;
  return data.data;
}
