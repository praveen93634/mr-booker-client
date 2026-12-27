"use client";

import type { ColumnDef } from "@tanstack/react-table";
import {
  Activity,
  Clock,
  Database,
  HardDrive,
  RefreshCw,
} from "lucide-react";
import { useMemo } from "react";
import { DataTable } from "@/components/shared/data-table";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppointments } from "@/features/appointments/hooks/use-appointments";
import { ForbiddenState } from "@/features/auth/components/permission-gate";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { PERMISSIONS } from "@/lib/constants";
import { formatDateTime } from "@/lib/formatters";
import type {
  ServiceCheckStatus,
  ServiceHealthItem,
} from "@/types/monitoring";
import { useRuntimeMetrics, useServiceHealth } from "../hooks/use-monitoring";
import { flattenMetrics } from "../services/monitoring-service";

function formatUptime(seconds: number | undefined): string {
  if (seconds === undefined || Number.isNaN(seconds)) return "—";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

const STATUS_BADGE: Record<
  ServiceCheckStatus,
  { label: string; tone: "green" | "amber" | "rose" }
> = {
  operational: { label: "Operational", tone: "green" },
  degraded: { label: "Degraded", tone: "amber" },
  unavailable: { label: "Unavailable", tone: "rose" },
};

const SERVICE_COLUMNS: ColumnDef<ServiceHealthItem>[] = [
  {
    accessorKey: "name",
    header: "Service",
    cell: ({ row }) => (
      <div className="min-w-[180px]">
        <div className="font-medium text-foreground">{row.original.name}</div>
        <div className="text-xs text-muted-foreground">
          {row.original.category}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const cfg = STATUS_BADGE[row.original.status];
      return <StatusBadge label={cfg.label} tone={cfg.tone} />;
    },
  },
  {
    accessorKey: "latencyMs",
    header: "Response Time",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-foreground tabular-nums">
        {row.original.latencyMs !== null
          ? `${row.original.latencyMs.toFixed(1)} ms`
          : "—"}
      </span>
    ),
  },
  {
    accessorKey: "detail",
    header: "Details",
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground">
        {row.original.detail}
      </span>
    ),
  },
  {
    accessorKey: "lastChecked",
    header: "Last Checked",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-xs text-muted-foreground tabular-nums">
        {formatDateTime(row.original.lastChecked)}
      </span>
    ),
  },
];

export function ServiceHealthView() {
  const { isAdmin, hasPermission } = useAuth();
  const allowed = isAdmin && hasPermission(PERMISSIONS.monitoringRead);

  const healthQuery = useServiceHealth();
  const metricsQuery = useRuntimeMetrics();
  const appointmentsQuery = useAppointments();
  const employeesQuery = useEmployees();

  const health = healthQuery.data;
  const counters = useMemo(
    () => flattenMetrics(metricsQuery.data),
    [metricsQuery.data]
  );

  const serviceRows: ServiceHealthItem[] = useMemo(() => {
    const checkedAt = health?.timestamp ?? null;
    const isDbHealthy = health?.database === "connected";

    return [
      {
        id: "core-service",
        name: "Core Application",
        category: "Platform",
        status: healthQuery.isError
          ? "unavailable"
          : health
            ? "operational"
            : "degraded",
        detail: health
          ? `Running smoothly · uptime ${formatUptime(health.uptimeSeconds)}`
          : healthQuery.isError
            ? "Could not reach application service"
            : "Checking status…",
        latencyMs: null,
        lastChecked: checkedAt,
      },
      {
        id: "database",
        name: "Database",
        category: "Data Store",
        status: healthQuery.isError
          ? "unavailable"
          : isDbHealthy
            ? health.dbLatencyMs > 500
              ? "degraded"
              : "operational"
            : "degraded",
        detail: isDbHealthy
          ? "Connected and responding"
          : healthQuery.isError
            ? "Connection check failed"
            : "Waiting for confirmation",
        latencyMs: health?.dbLatencyMs ?? null,
        lastChecked: checkedAt,
      },
      {
        id: "metrics",
        name: "Activity Counters",
        category: "Monitoring",
        status: metricsQuery.isError
          ? "unavailable"
          : metricsQuery.data
            ? "operational"
            : "degraded",
        detail: metricsQuery.data
          ? `${counters.length} live counters reporting`
          : metricsQuery.isError
            ? "Metrics unavailable"
            : "Checking status…",
        latencyMs: null,
        lastChecked: checkedAt,
      },
      {
        id: "appointments",
        name: "Appointments Service",
        category: "Operations",
        status: appointmentsQuery.isError
          ? "unavailable"
          : appointmentsQuery.data
            ? "operational"
            : "degraded",
        detail: appointmentsQuery.data
          ? `${appointmentsQuery.data.length} bookings loaded`
          : appointmentsQuery.isError
            ? "Unable to load bookings"
            : "Loading…",
        latencyMs: null,
        lastChecked:
          appointmentsQuery.dataUpdatedAt > 0
            ? new Date(appointmentsQuery.dataUpdatedAt).toISOString()
            : null,
      },
      {
        id: "employees",
        name: "Technicians Service",
        category: "Operations",
        status: employeesQuery.isError
          ? "unavailable"
          : employeesQuery.data
            ? "operational"
            : "degraded",
        detail: employeesQuery.data
          ? `${employeesQuery.data.length} technicians loaded`
          : employeesQuery.isError
            ? "Unable to load technicians"
            : "Loading…",
        latencyMs: null,
        lastChecked:
          employeesQuery.dataUpdatedAt > 0
            ? new Date(employeesQuery.dataUpdatedAt).toISOString()
            : null,
      },
    ];
  }, [
    appointmentsQuery.data,
    appointmentsQuery.dataUpdatedAt,
    appointmentsQuery.isError,
    counters.length,
    employeesQuery.data,
    employeesQuery.dataUpdatedAt,
    employeesQuery.isError,
    health,
    healthQuery.isError,
    metricsQuery.data,
    metricsQuery.isError,
  ]);

  if (!allowed) {
    return (
      <ForbiddenState
        title="Admin access required"
        description="Service health monitoring is restricted to administrators."
      />
    );
  }

  const allOperational = serviceRows.every((s) => s.status === "operational");
  const isFetching = healthQuery.isFetching || metricsQuery.isFetching;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Service Health"
        description="Live status of platform services, response times, and usage counters."
        badge={
          <StatusBadge
            label={allOperational ? "All Operational" : "Attention Needed"}
            tone={allOperational ? "green" : "amber"}
          />
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void healthQuery.refetch();
              void metricsQuery.refetch();
              void appointmentsQuery.refetch();
              void employeesQuery.refetch();
            }}
            disabled={isFetching}
          >
            <RefreshCw
              className={
                isFetching ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"
              }
            />
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Overall Status"
          value={
            healthQuery.isError
              ? "Offline"
              : allOperational
                ? "Healthy"
                : "Checking"
          }
          caption="Auto-refreshes every 30 seconds"
          icon={Activity}
          accentColor={allOperational ? "text-emerald-600" : "text-amber-600"}
          isLoading={healthQuery.isLoading}
        />
        <MetricCard
          label="Database Response"
          value={health ? `${health.dbLatencyMs.toFixed(0)} ms` : "—"}
          caption={
            health?.database === "connected"
              ? "Connected"
              : "Awaiting response"
          }
          icon={Database}
          accentColor="text-blue-600"
          isLoading={healthQuery.isLoading}
        />
        <MetricCard
          label="Uptime"
          value={formatUptime(health?.uptimeSeconds)}
          caption="Current continuous run"
          icon={Clock}
          isLoading={healthQuery.isLoading}
        />
        <MetricCard
          label="Memory Usage"
          value={
            health ? `${health.memory.heapUsedMb.toFixed(1)} MB` : "—"
          }
          caption={
            health
              ? `of ${health.memory.heapTotalMb.toFixed(1)} MB allocated`
              : "Runtime memory"
          }
          icon={HardDrive}
          isLoading={healthQuery.isLoading}
        />
      </div>

      <DataTable
        columns={SERVICE_COLUMNS}
        data={serviceRows}
        isLoading={healthQuery.isLoading}
        showPagination={false}
      />

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Live Usage Counters</CardTitle>
          <CardDescription>
            Real-time operational totals reported by the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          {metricsQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <Skeleton key={`metric-skel-${idx}`} className="h-16 w-full" />
              ))}
            </div>
          ) : metricsQuery.isError ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              Could not load live usage counters. Please try refreshing.
            </div>
          ) : counters.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No counters reported yet.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {counters.map((counter) => (
                <div
                  key={counter.key}
                  className="rounded-md border border-border bg-canvas px-3.5 py-2.5"
                >
                  <div className="truncate text-[11px] text-muted-foreground">
                    {counter.label}
                  </div>
                  <div className="mt-1 text-lg font-semibold text-foreground tabular-nums">
                    {typeof counter.value === "number"
                      ? counter.value.toLocaleString()
                      : counter.value}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
