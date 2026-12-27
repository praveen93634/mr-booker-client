"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAppointments } from "@/features/appointments/hooks/use-appointments";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { QUERY_KEYS, SERVICE_CATEGORIES } from "@/lib/constants";
import { isSameLocalDay } from "@/lib/formatters";
import type {
  DerivedDashboardSummary,
  ServiceBreakdownItem,
} from "@/types/dashboard";
import type { ServiceType } from "@/types/employee";
import { fetchHealthStatus } from "../services/dashboard-service";

export function useHealthStatus() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: QUERY_KEYS.health,
    queryFn: fetchHealthStatus,
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
    retry: 0,
  });
}

export function useDashboardSummary() {
  const appointmentsQuery = useAppointments();
  const employeesQuery = useEmployees();
  const healthQuery = useHealthStatus();

  const summary: DerivedDashboardSummary | undefined = useMemo(() => {
    if (!appointmentsQuery.data && !employeesQuery.data) return undefined;

    const appointments = appointmentsQuery.data ?? [];
    const employees = employeesQuery.data ?? [];

    const nonCancelled = appointments.filter((a) => a.status !== "cancelled");
    const completedCount = appointments.filter(
      (a) => a.status === "completed"
    ).length;
    const inProgressCount = appointments.filter(
      (a) => a.status === "in_progress"
    ).length;
    const confirmedCount = appointments.filter(
      (a) => a.status === "confirmed" || a.status === "pending"
    ).length;
    const cancelledCount = appointments.filter(
      (a) => a.status === "cancelled"
    ).length;
    const todayAppointments =
      appointmentsQuery.dataUpdatedAt > 0
        ? appointments.filter(
            (a) =>
              a.status !== "cancelled" &&
              isSameLocalDay(
                a.slotStart,
                new Date(appointmentsQuery.dataUpdatedAt)
              )
          ).length
        : 0;

    const activeEmployees = employees.filter((e) => e.isActive).length;
    const inactiveEmployees = employees.length - activeEmployees;

    const breakdownMap = new Map<ServiceType, ServiceBreakdownItem>();
    (Object.keys(SERVICE_CATEGORIES) as ServiceType[]).forEach((serviceType) => {
      breakdownMap.set(serviceType, {
        serviceType,
        label: SERVICE_CATEGORIES[serviceType].label,
        total: 0,
        completed: 0,
        inProgress: 0,
        confirmed: 0,
      });
    });

    for (const apt of nonCancelled) {
      const entry = breakdownMap.get(apt.serviceType);
      if (!entry) continue;
      entry.total += 1;
      if (apt.status === "completed") entry.completed += 1;
      if (apt.status === "in_progress") entry.inProgress += 1;
      if (apt.status === "confirmed" || apt.status === "pending") {
        entry.confirmed += 1;
      }
    }

    const recentAppointments = [...appointments]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 7);

    const roster = [...employees]
      .sort((a, b) => Number(b.isActive) - Number(a.isActive))
      .slice(0, 6);

    return {
      metrics: {
        totalAppointments: appointments.length,
        todayAppointments,
        inProgressCount,
        confirmedCount,
        completedCount,
        cancelledCount,
        totalEmployees: employees.length,
        activeEmployees,
        inactiveEmployees,
        completionRate:
          nonCancelled.length > 0
            ? Math.round((completedCount / nonCancelled.length) * 100)
            : 0,
      },
      serviceBreakdown: Array.from(breakdownMap.values()).sort(
        (a, b) => b.total - a.total
      ),
      recentAppointments,
      roster,
    };
  }, [
    appointmentsQuery.data,
    appointmentsQuery.dataUpdatedAt,
    employeesQuery.data,
  ]);

  return {
    data: summary,
    health: healthQuery.data,
    healthError: healthQuery.isError,
    isLoading: appointmentsQuery.isLoading || employeesQuery.isLoading,
    isError: appointmentsQuery.isError || employeesQuery.isError,
    error: appointmentsQuery.error ?? employeesQuery.error,
    isFetching: appointmentsQuery.isFetching || employeesQuery.isFetching,
    refetch: () => {
      void appointmentsQuery.refetch();
      void employeesQuery.refetch();
      void healthQuery.refetch();
    },
  };
}
