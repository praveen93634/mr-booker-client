"use client";

import { useMemo } from "react";
import { useAppointments } from "@/features/appointments/hooks/use-appointments";
import { deriveCustomersFromAppointments } from "../services/customers-service";

export function useDerivedCustomers() {
  const appointmentsQuery = useAppointments();

  const customers = useMemo(
    () => deriveCustomersFromAppointments(appointmentsQuery.data ?? []),
    [appointmentsQuery.data]
  );

  return {
    data: customers,
    isLoading: appointmentsQuery.isLoading,
    isError: appointmentsQuery.isError,
    error: appointmentsQuery.error,
    isFetching: appointmentsQuery.isFetching,
    refetch: appointmentsQuery.refetch,
  };
}
