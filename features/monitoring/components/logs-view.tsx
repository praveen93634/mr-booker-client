"use client";

import {
  AlertTriangle,
  CalendarCheck2,
  RefreshCw,
  ScrollText,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ForbiddenState } from "@/features/auth/components/permission-gate";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PERMISSIONS } from "@/lib/constants";
import type { ActivityLogEntry, LogFilters } from "@/types/monitoring";
import { useActivityLogs } from "../hooks/use-monitoring";
import { LOG_COLUMNS } from "./log-columns";
import { LogDetailSheet } from "./log-detail-sheet";
import { LogFilterBar } from "./log-filters";

const DEFAULT_FILTERS: LogFilters = {};
const EMPTY_LOGS: ActivityLogEntry[] = [];

export function LogsView() {
  const { isAdmin, hasPermission } = useAuth();
  const allowed = isAdmin && hasPermission(PERMISSIONS.monitoringRead);

  const [filters, setFilters] = useState<LogFilters>(DEFAULT_FILTERS);
  const [selectedLog, setSelectedLog] = useState<ActivityLogEntry | null>(null);

  const logsQuery = useActivityLogs();
  const allLogs = logsQuery.data ?? EMPTY_LOGS;

  const filteredLogs = useMemo(() => {
    const search = filters.search?.trim().toLowerCase();
    return allLogs.filter((entry) => {
      if (filters.level && filters.level !== "all" && entry.level !== filters.level) {
        return false;
      }
      if (
        filters.category &&
        filters.category !== "all" &&
        entry.category !== filters.category
      ) {
        return false;
      }
      if (search) {
        const haystack = [
          entry.event,
          entry.description,
          entry.actor,
          entry.reference,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });
  }, [allLogs, filters]);

  const stats = useMemo(() => {
    const total = allLogs.length;
    const appointments = allLogs.filter(
      (l) => l.category === "appointment"
    ).length;
    const staff = allLogs.filter(
      (l) => l.category === "technician" || l.category === "location"
    ).length;
    const warnings = allLogs.filter((l) => l.level === "warning").length;
    return { total, appointments, staff, warnings };
  }, [allLogs]);

  if (!allowed) {
    return (
      <ForbiddenState
        title="Admin access required"
        description="Activity logs are restricted to administrators."
      />
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Activity Logs"
        description="Chronological record of bookings, job progress, cancellations, and technician updates."
        badge={
          <span className="rounded-md border border-border bg-white px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            {stats.total} events
          </span>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => logsQuery.refetch()}
            disabled={logsQuery.isFetching}
          >
            <RefreshCw
              className={
                logsQuery.isFetching
                  ? "h-3.5 w-3.5 animate-spin"
                  : "h-3.5 w-3.5"
              }
            />
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Events"
          value={stats.total}
          caption="Recent operational activity"
          icon={ScrollText}
          isLoading={logsQuery.isLoading}
        />
        <MetricCard
          label="Booking Events"
          value={stats.appointments}
          caption="Created, started, completed"
          icon={CalendarCheck2}
          accentColor="text-blue-600"
          isLoading={logsQuery.isLoading}
        />
        <MetricCard
          label="Staff & Locations"
          value={stats.staff}
          caption="Onboarding & location updates"
          icon={Users}
          accentColor="text-emerald-600"
          isLoading={logsQuery.isLoading}
        />
        <MetricCard
          label="Warnings"
          value={stats.warnings}
          caption="Cancellations & inactive staff"
          icon={AlertTriangle}
          accentColor="text-amber-600"
          isLoading={logsQuery.isLoading}
        />
      </div>

      {logsQuery.isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {logsQuery.error?.message ??
            "Could not load activity logs. Please try refreshing."}
        </div>
      ) : null}

      <DataTable
        columns={LOG_COLUMNS}
        data={filteredLogs}
        isLoading={logsQuery.isLoading}
        pageSize={12}
        onRowClick={(entry) => setSelectedLog(entry)}
        emptyTitle="No matching events"
        emptyDescription="No activity events match your current filters."
        emptyAction={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters(DEFAULT_FILTERS)}
          >
            Clear Filters
          </Button>
        }
        toolbar={
          <LogFilterBar
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            resultCount={filteredLogs.length}
          />
        }
      />

      <LogDetailSheet
        log={selectedLog}
        open={selectedLog !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedLog(null);
        }}
      />
    </div>
  );
}
