"use client";

import {
  Calendar,
  MapPin,
  RefreshCw,
  RotateCcw,
  Route,
  Search,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { JobLifecycleTracker } from "@/components/shared/job-lifecycle-tracker";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AppointmentDetailSheet } from "@/features/appointments/components/appointment-detail-sheet";
import {
  useAppointments,
  useCancelAppointment,
  useCompleteAppointment,
  useRescheduleAppointment,
  useStartAppointment,
} from "@/features/appointments/hooks/use-appointments";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  APPOINTMENT_STATUS_CONFIG,
  PERMISSIONS,
  SERVICE_CATEGORIES,
} from "@/lib/constants";
import { formatCompactDate, formatTimeRange } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Appointment } from "@/types/appointment";

type StageFilter = "all" | "assigned" | "in_progress" | "completed" | "cancelled";

const STAGE_TABS: Array<{ id: StageFilter; label: string }> = [
  { id: "all", label: "All Jobs" },
  { id: "assigned", label: "Booked & Assigned" },
  { id: "in_progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

const EMPTY_APPOINTMENTS: Appointment[] = [];

export function JobTrackerView() {
  const { isAdmin, hasPermission, canUpdateAppointmentStatus } = useAuth();
  const canCancel = hasPermission(PERMISSIONS.appointmentsDelete);
  const canReschedule = isAdmin && hasPermission(PERMISSIONS.appointmentsEdit);

  const [stageFilter, setStageFilter] = useState<StageFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const appointmentsQuery = useAppointments();
  const startMutation = useStartAppointment();
  const completeMutation = useCompleteAppointment();
  const rescheduleMutation = useRescheduleAppointment();
  const cancelMutation = useCancelAppointment();

  const allAppointments = appointmentsQuery.data ?? EMPTY_APPOINTMENTS;

  const stats = useMemo(() => {
    const bookedOrAssigned = allAppointments.filter(
      (a) => a.status === "pending" || a.status === "confirmed"
    ).length;
    const inProgress = allAppointments.filter(
      (a) => a.status === "in_progress"
    ).length;
    const completed = allAppointments.filter(
      (a) => a.status === "completed"
    ).length;
    const cancelled = allAppointments.filter(
      (a) => a.status === "cancelled"
    ).length;
    return { bookedOrAssigned, inProgress, completed, cancelled };
  }, [allAppointments]);

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...allAppointments]
      .filter((apt) => {
        if (
          stageFilter === "assigned" &&
          apt.status !== "pending" &&
          apt.status !== "confirmed"
        ) {
          return false;
        }
        if (stageFilter === "in_progress" && apt.status !== "in_progress") {
          return false;
        }
        if (stageFilter === "completed" && apt.status !== "completed") {
          return false;
        }
        if (stageFilter === "cancelled" && apt.status !== "cancelled") {
          return false;
        }
        if (query) {
          const haystack = [
            apt.bookingCode,
            apt.customerName,
            apt.employee.name,
            apt.problem,
            apt.address,
            SERVICE_CATEGORIES[apt.serviceType].label,
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.slotStart).getTime() - new Date(a.slotStart).getTime()
      );
  }, [allAppointments, search, stageFilter]);

  const selectedAppointment = useMemo(
    () => allAppointments.find((apt) => apt.id === selectedId) ?? null,
    [allAppointments, selectedId]
  );

  const isMutating =
    startMutation.isPending ||
    completeMutation.isPending ||
    rescheduleMutation.isPending ||
    cancelMutation.isPending;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Job Tracker"
        description="Follow every booking through Booked, Assigned, Arrived, In Progress, and Completed."
        badge={
          <span className="rounded-md border border-border bg-white px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            {allAppointments.length} jobs
          </span>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => void appointmentsQuery.refetch()}
            disabled={appointmentsQuery.isFetching}
          >
            <RefreshCw
              className={
                appointmentsQuery.isFetching
                  ? "h-3.5 w-3.5 animate-spin"
                  : "h-3.5 w-3.5"
              }
            />
            Refresh
          </Button>
        }
      />

      {/* Lifecycle Summary KPIs */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <MetricCard
          label="Booked & Assigned"
          value={stats.bookedOrAssigned}
          caption="Waiting to start on site"
          isLoading={appointmentsQuery.isLoading}
        />
        <MetricCard
          label="In Progress"
          value={stats.inProgress}
          caption="Currently being serviced"
          isLoading={appointmentsQuery.isLoading}
        />
        <MetricCard
          label="Completed"
          value={stats.completed}
          caption="Finished visits"
          isLoading={appointmentsQuery.isLoading}
        />
        <MetricCard
          label="Cancelled"
          value={stats.cancelled}
          caption="Closed before visit"
          isLoading={appointmentsQuery.isLoading}
        />
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {STAGE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStageFilter(tab.id)}
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                stageFilter === tab.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-[240px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, customer, technician..."
              className="pl-8 pr-7 text-[13px]"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
          {search || stageFilter !== "all" ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setStageFilter("all");
              }}
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {appointmentsQuery.isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {appointmentsQuery.error?.message ??
            "Could not load jobs. Please try refreshing."}
        </div>
      ) : null}

      {/* Lifecycle Cards */}
      {appointmentsQuery.isLoading ? (
        <div className="space-y-3.5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={`tracker-skel-${idx}`}
              className="rounded-lg border border-border bg-white p-5 space-y-4"
            >
              <Skeleton className="h-5 w-64" />
              <Skeleton className="h-12 w-full" />
            </div>
          ))}
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="rounded-lg border border-border bg-white">
          <EmptyState
            icon={Route}
            title="No jobs match this stage"
            description="Adjust your stage filter or search term to view other bookings."
          />
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredAppointments.map((apt) => {
            const statusCfg = APPOINTMENT_STATUS_CONFIG[apt.status];
            const serviceCfg = SERVICE_CATEGORIES[apt.serviceType];

            return (
              <button
                key={apt.id}
                type="button"
                onClick={() => setSelectedId(apt.id)}
                className="group w-full rounded-lg border border-border bg-white p-5 text-left transition-colors hover:border-[#cbd5e1] hover:bg-[#fcfcfd] cursor-pointer"
              >
                {/* Card Header */}
                <div className="flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                        {apt.bookingCode}
                      </span>
                      <StatusBadge label={statusCfg.label} tone={statusCfg.tone} />
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${serviceCfg.dotColor}`}
                        />
                        {serviceCfg.label}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-foreground group-hover:text-blue-700 transition-colors">
                      {apt.problem}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{apt.customerName}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate max-w-[260px]">
                          {apt.address}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="h-3 w-3 shrink-0" />
                        {formatCompactDate(apt.slotStart)},{" "}
                        {formatTimeRange(apt.slotStart, apt.slotEnd)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5 rounded-md border border-border/70 bg-canvas px-3 py-1.5">
                    <UserAvatar name={apt.employee.name} size="sm" />
                    <div className="leading-tight">
                      <div className="text-xs font-medium text-foreground">
                        {apt.employee.name}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        Assigned Technician
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lifecycle Stepper */}
                <div className="pt-4">
                  <JobLifecycleTracker
                    status={apt.status}
                    technicianName={apt.employee.name}
                    createdAt={apt.createdAt}
                    startedAt={apt.startedAt}
                    completedAt={apt.completedAt}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}

      <AppointmentDetailSheet
        appointment={selectedAppointment}
        open={selectedId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        onReschedule={async (id, data) => {
          await rescheduleMutation.mutateAsync({ id, data });
        }}
        onStart={async (id) => {
          await startMutation.mutateAsync(id);
        }}
        onComplete={async (id) => {
          await completeMutation.mutateAsync(id);
        }}
        onCancel={async (id) => {
          await cancelMutation.mutateAsync(id);
        }}
        canUpdateStatus={
          selectedAppointment
            ? canUpdateAppointmentStatus(selectedAppointment)
            : false
        }
        canReschedule={canReschedule}
        canCancel={canCancel}
        isMutating={isMutating}
      />
    </div>
  );
}
