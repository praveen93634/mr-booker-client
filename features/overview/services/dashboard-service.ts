import { apiClient } from "@/lib/api-client";
import type { HealthStatus } from "@/types/api";

export async function fetchHealthStatus(): Promise<HealthStatus> {
  const result = await apiClient.get<HealthStatus>("/health", {
    skipAuthRefresh: true,
  });
  return result.data;
}
