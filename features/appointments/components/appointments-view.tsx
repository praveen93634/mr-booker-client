"use client";

import {
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  Wrench,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { PERMISSIONS, SERVICE_CATEGORIES } from "@/lib/constants";
import { isSameLocalDay } from "@/lib/formatters";
import type { Appointment, AppointmentFilters } from "@/types/appointment";
import type { Employee } from "@/types/employee";
import {
  useAppointments,
  useCancelAppointment,
  useCompleteAppointment,
  useCreateAppointment,
  useRescheduleAppointment,
  useStartAppointment,
} from "../hooks/use-appointments";
import { createAppointmentColumns } from "./appointment-columns";
import { AppointmentDetailSheet } from "./appointment-detail-sheet";
import { AppointmentFilterBar } from "./appointment-filters";
import { CreateAppointmentDialog } from "./create-appointment-dialog";

const DEFAULT_FILTERS: AppointmentFilters = {};
const EMPTY_APPOINTMENTS: Appointment[] = [];
const EMPTY_EMPLOYEES: Employee[] = [];

export function AppointmentsView() {
  const [filters, setFilters] = useState<AppointmentFilters>(DEFAULT_FILTERS);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { isAdmin, hasPermission, canUpdateAppointmentStatus } = useAuth();
  const canCreate = hasPermission(PERMISSIONS.appointmentsCreate);
  const canCancel = hasPermission(PERMISSIONS.appointmentsDelete);
  const canReschedule =
    isAdmin && hasPermission(PERMISSIONS.appointmentsEdit);

  const appointmentsQuery = useAppointments();
  const employeesQuery = useEmployees();

  const createMutation = useCreateAppointment();
  const rescheduleMutation = useRescheduleAppointment();
  const startMutation = useStartAppointment();
  const completeMutation = useCompleteAppointment();
  const cancelMutation = useCancelAppointment();

  const allAppointments = appointmentsQuery.data ?? EMPTY_APPOINTMENTS;
  const employees = employeesQuery.data ?? EMPTY_EMPLOYEES;

  const filteredAppointments = useMemo(() => {
    const search = filters.search?.trim().toLowerCase();
    return allAppointments.filter((apt) => {
      if (
        filters.status &&
        filters.status !== "all" &&
        apt.status !== filters.status
      ) {
        return false;
      }
      if (
        filters.serviceType &&
        filters.serviceType !== "all" &&
        apt.serviceType !== filters.serviceType
      ) {
        return false;
      }
      if (
        filters.employeeId !== undefined &&
        filters.employeeId !== "all" &&
        apt.employeeId !== filters.employeeId
      ) {
        return false;
      }
      if (search) {
        const haystack = [
          apt.bookingCode,
          apt.customerName,
          apt.customerPhone,
          apt.problem,
          apt.address,
          apt.employee.name,
          SERVICE_CATEGORIES[apt.serviceType].label,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });
  }, [allAppointments, filters]);

  const selectedAppointment: Appointment | null = useMemo(
    () => allAppointments.find((apt) => apt.id === selectedId) ?? null,
    [allAppointments, selectedId]
  );

  const stats = useMemo(() => {
    const today =
      appointmentsQuery.dataUpdatedAt > 0
        ? allAppointments.filter(
            (a) =>
              a.status !== "cancelled" &&
              isSameLocalDay(
                a.slotStart,
                new Date(appointmentsQuery.dataUpdatedAt)
              )
          ).length
        : 0;
    const confirmed = allAppointments.filter(
      (a) => a.status === "confirmed" || a.status === "pending"
    ).length;
    const inProgress = allAppointments.filter(
      (a) => a.status === "in_progress"
    ).length;
    const completed = allAppointments.filter(
      (a) => a.status === "completed"
    ).length;
    return { today, confirmed, inProgress, completed };
  }, [allAppointments, appointmentsQuery.dataUpdatedAt]);

  const columns = useMemo(
    () =>
      createAppointmentColumns({
        onSelect: (apt) => setSelectedId(apt.id),
        onStart: (id) => startMutation.mutate(id),
        onComplete: (id) => completeMutation.mutate(id),
        onCancel: (id) => cancelMutation.mutate(id),
        canUpdateStatus: canUpdateAppointmentStatus,
        canCancel,
      }),
    [canCancel, canUpdateAppointmentStatus, cancelMutation, completeMutation, startMutation]
  );

  const isMutating =
    rescheduleMutation.isPending ||
    startMutation.isPending ||
    completeMutation.isPending ||
    cancelMutation.isPending;

  return (
    <div className="space-y-5">
      <PageHeader
        title={isAdmin ? "Appointments" : "My Jobs"}
        description={
          isAdmin
            ? "Schedule, track, reschedule, and manage service bookings."
            : "View your assigned appointments and update job status from start to completion."
        }
        badge={
          <span className="rounded-md border border-border bg-white px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            {allAppointments.length} total
          </span>
        }
        actions={
          <>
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
            {canCreate ? (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Book Appointment
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Scheduled Today"
          value={stats.today}
          caption="Active arrival windows today"
          icon={CalendarCheck2}
          isLoading={appointmentsQuery.isLoading}
        />
        <MetricCard
          label="Upcoming"
          value={stats.confirmed}
          caption="Pending or confirmed bookings"
          icon={Clock}
          accentColor="text-sky-600"
          isLoading={appointmentsQuery.isLoading}
        />
        <MetricCard
          label="In Progress"
          value={stats.inProgress}
          caption="Technicians currently on site"
          icon={Wrench}
          accentColor="text-blue-600"
          isLoading={appointmentsQuery.isLoading}
        />
        <MetricCard
          label="Completed"
          value={stats.completed}
          caption="Closed service appointments"
          icon={CheckCircle2}
          accentColor="text-emerald-600"
          isLoading={appointmentsQuery.isLoading}
        />
      </div>

      {appointmentsQuery.isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {appointmentsQuery.error?.message ??
            "Could not load appointments. Please try refreshing."}
        </div>
      ) : null}

      <DataTable
        columns={columns}
        data={filteredAppointments}
        isLoading={appointmentsQuery.isLoading}
        pageSize={10}
        onRowClick={(apt) => setSelectedId(apt.id)}
        emptyTitle="No matching appointments"
        emptyDescription="No bookings match your current filters. Clear filters or book a new appointment."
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
          <AppointmentFilterBar
            filters={filters}
            employees={employees}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            resultCount={filteredAppointments.length}
          />
        }
      />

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

      <CreateAppointmentDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={async (data) => {
          await createMutation.mutateAsync(data);
        }}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}
