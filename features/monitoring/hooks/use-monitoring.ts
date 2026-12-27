"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAppointments } from "@/features/appointments/hooks/use-appointments";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { PERMISSIONS, QUERY_KEYS } from "@/lib/constants";
import {
  deriveActivityLogs,
  fetchRuntimeMetrics,
  fetchServiceHealth,
} from "../services/monitoring-service";

export function useServiceHealth() {
  const { isAdmin, hasPermission } = useAuth();
  const allowed = isAdmin && hasPermission(PERMISSIONS.monitoringRead);

  return useQuery({
    queryKey: QUERY_KEYS.health,
    queryFn: fetchServiceHealth,
    enabled: allowed,
    refetchInterval: 30 * 1000,
    retry: 0,
  });
}

export function useRuntimeMetrics() {
  const { isAdmin, hasPermission } = useAuth();
  const allowed = isAdmin && hasPermission(PERMISSIONS.monitoringRead);

  return useQuery({
    queryKey: QUERY_KEYS.metrics,
    queryFn: fetchRuntimeMetrics,
    enabled: allowed,
    refetchInterval: 30 * 1000,
    retry: 0,
  });
}

export function useActivityLogs() {
  const appointmentsQuery = useAppointments();
  const employeesQuery = useEmployees();

  const logs = useMemo(
    () =>
      deriveActivityLogs(
        appointmentsQuery.data ?? [],
        employeesQuery.data ?? []
      ),
    [appointmentsQuery.data, employeesQuery.data]
  );

  return {
    data: logs,
    isLoading: appointmentsQuery.isLoading || employeesQuery.isLoading,
    isError: appointmentsQuery.isError || employeesQuery.isError,
    error: appointmentsQuery.error ?? employeesQuery.error,
    isFetching: appointmentsQuery.isFetching || employeesQuery.isFetching,
    refetch: () => {
      void appointmentsQuery.refetch();
      void employeesQuery.refetch();
    },
  };
}
