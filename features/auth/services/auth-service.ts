import { apiClient } from "@/lib/api-client";
import type {
  AuthSessionResponse,
  AuthUser,
  LoginRequest,
  LogoutRequest,
} from "@/types/auth";

export async function loginApi(
  credentials: LoginRequest
): Promise<AuthSessionResponse> {
  const result = await apiClient.post<AuthSessionResponse, LoginRequest>(
    "/api/auth/login",
    credentials,
    { skipAuthRefresh: true }
  );
  return result.data;
}

export async function logoutApi(options: LogoutRequest = {}): Promise<void> {
  await apiClient.post<Record<string, unknown>, LogoutRequest>(
    "/api/auth/logout",
    options,
    { skipAuthRefresh: true }
  );
}

export async function fetchMeApi(): Promise<AuthUser> {
  const result = await apiClient.get<AuthUser>("/api/auth/me");
  return result.data;
}
