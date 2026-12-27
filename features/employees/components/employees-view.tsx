"use client";

import {
  CheckCircle2,
  MapPin,
  Plus,
  RefreshCw,
  UserMinus,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useAppointments } from "@/features/appointments/hooks/use-appointments";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PERMISSIONS, SERVICE_CATEGORIES } from "@/lib/constants";
import type { Appointment } from "@/types/appointment";
import type { Employee, EmployeeFilters } from "@/types/employee";
import {
  useCreateEmployee,
  useDeleteEmployee,
  useEmployees,
  useUpdateEmployeeLocation,
  useUpdateEmployeeStatus,
} from "../hooks/use-employees";
import { CreateEmployeeDialog } from "./create-employee-dialog";
import { EmployeeCardGrid } from "./employee-card-grid";
import {
  createEmployeeColumns,
  type EmployeeRow,
} from "./employee-columns";
import { EmployeeDetailSheet } from "./employee-detail-sheet";
import {
  EmployeeFilterBar,
  type EmployeeViewMode,
} from "./employee-filters";

const DEFAULT_FILTERS: EmployeeFilters = {};
const EMPTY_EMPLOYEES: Employee[] = [];
const EMPTY_APPOINTMENTS: Appointment[] = [];

export function EmployeesView() {
  const [filters, setFilters] = useState<EmployeeFilters>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<EmployeeViewMode>("table");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { isAdmin, hasPermission, canEditEmployee } = useAuth();
  const canCreate = hasPermission(PERMISSIONS.employeesCreate);
  const canDelete = hasPermission(PERMISSIONS.employeesDelete);

  const employeesQuery = useEmployees();
  const appointmentsQuery = useAppointments();

  const createMutation = useCreateEmployee();
  const statusMutation = useUpdateEmployeeStatus();
  const locationMutation = useUpdateEmployeeLocation();
  const deleteMutation = useDeleteEmployee();

  const rawEmployees = employeesQuery.data ?? EMPTY_EMPLOYEES;
  const appointments = appointmentsQuery.data ?? EMPTY_APPOINTMENTS;

  const employeeRows: EmployeeRow[] = useMemo(() => {
    const activeCounts = new Map<number, number>();
    const completedCounts = new Map<number, number>();

    for (const apt of appointments) {
      if (
        apt.status === "pending" ||
        apt.status === "confirmed" ||
        apt.status === "in_progress"
      ) {
        activeCounts.set(
          apt.employeeId,
          (activeCounts.get(apt.employeeId) ?? 0) + 1
        );
      } else if (apt.status === "completed") {
        completedCounts.set(
          apt.employeeId,
          (completedCounts.get(apt.employeeId) ?? 0) + 1
        );
      }
    }

    return rawEmployees.map((emp) => ({
      ...emp,
      activeJobs: activeCounts.get(emp.id) ?? 0,
      completedJobs: completedCounts.get(emp.id) ?? 0,
    }));
  }, [appointments, rawEmployees]);

  const filteredEmployees = useMemo(() => {
    const search = filters.search?.trim().toLowerCase();
    return employeeRows.filter((emp) => {
      if (
        filters.serviceType &&
        filters.serviceType !== "all" &&
        emp.serviceType !== filters.serviceType
      ) {
        return false;
      }
      if (filters.activeOnly === "active" && !emp.isActive) return false;
      if (filters.activeOnly === "inactive" && emp.isActive) return false;
      if (search) {
        const haystack = [
          emp.name,
          emp.phone,
          emp.lastAddress ?? "",
          SERVICE_CATEGORIES[emp.serviceType].label,
          `EMP-${String(emp.id).padStart(3, "0")}`,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });
  }, [employeeRows, filters]);

  const selectedEmployee: EmployeeRow | null = useMemo(
    () => employeeRows.find((emp) => emp.id === selectedId) ?? null,
    [employeeRows, selectedId]
  );

  const stats = useMemo(() => {
    const total = employeeRows.length;
    const active = employeeRows.filter((e) => e.isActive).length;
    const inactive = total - active;
    const withGps = employeeRows.filter(
      (e) => e.lastLatitude !== null && e.lastLongitude !== null
    ).length;
    return { total, active, inactive, withGps };
  }, [employeeRows]);

  const columns = useMemo(
    () =>
      createEmployeeColumns({
        onSelect: (emp) => setSelectedId(emp.id),
        onToggleActive: (id: number, nextActive: boolean) => {
          statusMutation.mutate({ id, isActive: nextActive });
        },
        onDelete: (emp) => setSelectedId(emp.id),
        canEdit: canEditEmployee,
        canDelete,
      }),
    [canDelete, canEditEmployee, statusMutation]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title={isAdmin ? "Employees" : "My Profile"}
        description={
          isAdmin
            ? "Manage technicians, availability, and current locations."
            : "Manage your availability and current location."
        }
        badge={
          <span className="rounded-md border border-border bg-white px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            {stats.total} staff
          </span>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void employeesQuery.refetch();
                void appointmentsQuery.refetch();
              }}
              disabled={employeesQuery.isFetching}
            >
              <RefreshCw
                className={
                  employeesQuery.isFetching
                    ? "h-3.5 w-3.5 animate-spin"
                    : "h-3.5 w-3.5"
                }
              />
              Refresh
            </Button>
            {canCreate ? (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Add Technician
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Technicians"
          value={stats.total}
          caption="Across 5 service trades"
          icon={Users}
          isLoading={employeesQuery.isLoading}
        />
        <MetricCard
          label="Active for Dispatch"
          value={stats.active}
          caption="Eligible for auto-assignment"
          icon={CheckCircle2}
          accentColor="text-emerald-600"
          isLoading={employeesQuery.isLoading}
        />
        <MetricCard
          label="Inactive"
          value={stats.inactive}
          caption="Paused from new bookings"
          icon={UserMinus}
          accentColor="text-amber-600"
          isLoading={employeesQuery.isLoading}
        />
        <MetricCard
          label="Location Tracked"
          value={stats.withGps}
          caption="With current location recorded"
          icon={MapPin}
          accentColor="text-blue-600"
          isLoading={employeesQuery.isLoading}
        />
      </div>

      {employeesQuery.isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {employeesQuery.error?.message ??
            "Could not load employees. Please try refreshing."}
        </div>
      ) : null}

      {viewMode === "table" ? (
        <DataTable
          columns={columns}
          data={filteredEmployees}
          isLoading={employeesQuery.isLoading}
          pageSize={10}
          onRowClick={(emp) => setSelectedId(emp.id)}
          emptyTitle="No matching employees"
          emptyDescription="No technicians match your current filter selection."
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
            <EmployeeFilterBar
              filters={filters}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              resultCount={filteredEmployees.length}
            />
          }
        />
      ) : (
        <div className="space-y-3.5">
          <div className="rounded-lg border border-border bg-white px-4 py-3">
            <EmployeeFilterBar
              filters={filters}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              resultCount={filteredEmployees.length}
            />
          </div>
          <EmployeeCardGrid
            employees={filteredEmployees}
            isLoading={employeesQuery.isLoading}
            onSelect={(emp) => setSelectedId(emp.id)}
          />
        </div>
      )}

      <EmployeeDetailSheet
        employee={selectedEmployee}
        open={selectedId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        onToggleActive={async (id, nextActive) => {
          await statusMutation.mutateAsync({ id, isActive: nextActive });
        }}
        onUpdateLocation={async (id, data) => {
          await locationMutation.mutateAsync({ id, data });
        }}
        onDelete={async (id) => {
          await deleteMutation.mutateAsync(id);
        }}
        canEdit={selectedEmployee ? canEditEmployee(selectedEmployee.id) : false}
        canDelete={canDelete}
        isUpdating={
          statusMutation.isPending ||
          locationMutation.isPending ||
          deleteMutation.isPending
        }
      />

      <CreateEmployeeDialog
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
