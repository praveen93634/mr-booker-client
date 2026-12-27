"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { QUERY_KEYS } from "@/lib/constants";
import type {
  AvailabilityQuery,
  CreateAppointmentInput,
  RescheduleAppointmentInput,
} from "@/types/appointment";
import {
  cancelAppointmentApi,
  checkAvailabilityApi,
  completeAppointmentApi,
  createAppointmentApi,
  fetchAppointments,
  fetchAppointmentsByPhone,
  fetchMyAppointments,
  rescheduleAppointmentApi,
  startAppointmentApi,
} from "../services/appointments-service";

export function useAppointments() {
  const { isAdmin, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: isAdmin ? QUERY_KEYS.appointments.all : QUERY_KEYS.appointments.my,
    queryFn: isAdmin ? fetchAppointments : fetchMyAppointments,
    enabled: isAuthenticated,
  });
}

export function useAppointmentsByPhone(
  customerPhone: string | null,
  activeOnly = false
) {
  return useQuery({
    queryKey: QUERY_KEYS.appointments.byPhone(customerPhone ?? "", activeOnly),
    queryFn: () => fetchAppointmentsByPhone(customerPhone ?? "", activeOnly),
    enabled: Boolean(customerPhone),
  });
}

export function useCheckAvailability() {
  return useMutation({
    mutationFn: (query: AvailabilityQuery) => checkAvailabilityApi(query),
    onError: (error: Error) => {
      toast.error(error.message || "Could not check availability");
    },
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateAppointmentInput) => createAppointmentApi(input),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
      const { appointment, replayed } = result;
      toast.success(
        replayed
          ? `Booking ${appointment.bookingCode} already exists`
          : `Booked ${appointment.bookingCode} · assigned to ${appointment.employee.name}`
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not book appointment");
    },
  });
}

export function useRescheduleAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: RescheduleAppointmentInput;
    }) => rescheduleAppointmentApi(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
      toast.success(`Rescheduled ${updated.bookingCode}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not reschedule appointment");
    },
  });
}

export function useStartAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => startAppointmentApi(id),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
      toast.success(`Started ${updated.bookingCode}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not start appointment");
    },
  });
}

export function useCompleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => completeAppointmentApi(id),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
      toast.success(`Completed ${updated.bookingCode}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not complete appointment");
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => cancelAppointmentApi(id),
    onSuccess: ({ appointment }) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
      toast.success(`Cancelled ${appointment.bookingCode}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not cancel appointment");
    },
  });
}
