import { clearServiceWorkerApiCache } from "@/lib/cache-utils";
import type {
  ApiErrorResponse,
  ApiFieldError,
  ApiSuccessResponse,
} from "@/types/api";

export class ApiClientError extends Error {
  status: number;
  errors: ApiFieldError[];

  constructor(message: string, status: number, errors: ApiFieldError[] = []) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

function resolveUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path}`;
}

export interface ApiResult<T> {
  data: T;
  message: string;
  status: number;
}

interface RequestOptions extends RequestInit {
  /** Skip automatic refresh-on-401 (used by login, refresh, logout, and public health checks). */
  skipAuthRefresh?: boolean;
}

type UnauthorizedListener = () => void;

let unauthorizedListener: UnauthorizedListener | null = null;
let refreshInFlight: Promise<boolean> | null = null;

export function setUnauthorizedListener(
  listener: UnauthorizedListener | null
): void {
  unauthorizedListener = listener;
}

async function performCookieRefresh(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const response = await fetch(resolveUrl("/api/auth/refresh"), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function resolveCacheMode(url: string, initCache?: RequestCache): RequestCache {
  if (initCache) return initCache;
  if (
    url.startsWith("/api/auth") ||
    url === "/health" ||
    url === "/metrics"
  ) {
    return "no-store";
  }
  // Honor server Cache-Control and ETag / 304 validation on safe reads.
  return "default";
}

async function request<T>(
  url: string,
  options: RequestOptions = {},
  isRetry = false
): Promise<ApiResult<T>> {
  const { skipAuthRefresh = false, ...init } = options;

  const response = await fetch(resolveUrl(url), {
    ...init,
    cache: resolveCacheMode(url, init.cache),
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  // Single-flight HttpOnly cookie rotation on 401 so parallel queries never reuse a revoked token.
  if (response.status === 401 && !skipAuthRefresh && !isRetry) {
    const refreshed = await performCookieRefresh();
    if (refreshed) {
      return request<T>(url, options, true);
    }
    unauthorizedListener?.();
  }

  let body: ApiSuccessResponse<T> | ApiErrorResponse | null = null;
  try {
    body = (await response.json()) as
      | ApiSuccessResponse<T>
      | ApiErrorResponse;
  } catch {
    body = null;
  }

  if (!response.ok || (body && body.success === false)) {
    const errorBody = body as ApiErrorResponse | null;
    const fieldDetails = errorBody?.errors?.length
      ? `: ${errorBody.errors.map((e) => e.message).join("; ")}`
      : "";
    throw new ApiClientError(
      `${errorBody?.message ?? `Request failed with status ${response.status}`}${fieldDetails}`,
      response.status,
      errorBody?.errors ?? []
    );
  }

  if (!body || !("data" in body)) {
    throw new ApiClientError(
      "Unexpected response format from server",
      response.status
    );
  }

  // Wipe cached API reads after successful mutations so UI refetches always see server truth.
  const method = (init.method ?? "GET").toUpperCase();
  if (method !== "GET" && url.startsWith("/api/") && !url.startsWith("/api/auth")) {
    clearServiceWorkerApiCache();
  }

  return {
    data: body.data,
    message: body.message,
    status: response.status,
  };
}

export const apiClient = {
  get: <T>(url: string, options?: RequestOptions) =>
    request<T>(url, { ...options, method: "GET" }),
  post: <T, B = Record<string, never>>(
    url: string,
    body?: B,
    options?: RequestOptions
  ) =>
    request<T>(url, {
      ...options,
      method: "POST",
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    }),
  patch: <T, B = Record<string, never>>(
    url: string,
    body?: B,
    options?: RequestOptions
  ) =>
    request<T>(url, {
      ...options,
      method: "PATCH",
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    }),
  delete: <T>(url: string, options?: RequestOptions) =>
    request<T>(url, { ...options, method: "DELETE" }),
};
