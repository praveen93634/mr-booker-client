import type { HealthStatus } from "./api";

export type ServiceCheckStatus = "operational" | "degraded" | "unavailable";

export interface ServiceHealthItem {
  id: string;
  name: string;
  category: string;
  status: ServiceCheckStatus;
  detail: string;
  latencyMs: number | null;
  lastChecked: string | null;
}

export type RuntimeMetrics = Record<string, unknown>;

export interface MetricCounter {
  key: string;
  label: string;
  value: string | number;
}

export type LogLevel = "info" | "success" | "warning";

export type LogCategory = "appointment" | "technician" | "location";

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  category: LogCategory;
  event: string;
  description: string;
  actor: string;
  reference: string;
  metadata: Array<{ label: string; value: string }>;
}

export interface LogFilters {
  search?: string;
  level?: LogLevel | "all";
  category?: LogCategory | "all";
}

export type { HealthStatus };
