"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { QUERY_KEYS } from "@/lib/constants";
import type {
  CreateEmployeeInput,
  UpdateEmployeeLocationInput,
} from "@/types/employee";
import {
  createEmployeeApi,
  deleteEmployeeApi,
  fetchEmployees,
  updateEmployeeLocationApi,
  updateEmployeeStatusApi,
  type ListEmployeesParams,
} from "../services/employees-service";

export function useEmployees(params: ListEmployeesParams = {}) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: QUERY_KEYS.employees.list({
      serviceType: params.serviceType,
      activeOnly: params.activeOnly,
    }),
    queryFn: () => fetchEmployees(params),
    enabled: isAuthenticated,
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateEmployeeInput) => createEmployeeApi(input),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
      toast.success(`Added ${created.name}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not add employee");
    },
  });
}

export function useUpdateEmployeeStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      updateEmployeeStatusApi(id, { isActive }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
      toast.success(
        `${updated.name} marked ${updated.isActive ? "Active" : "Inactive"}`
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not update employee status");
    },
  });
}

export function useUpdateEmployeeLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateEmployeeLocationInput;
    }) => updateEmployeeLocationApi(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
      toast.success(`Updated location for ${updated.name}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not update employee location");
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteEmployeeApi(id),
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments.all });
      toast.success(message || "Employee deleted or deactivated");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not remove employee");
    },
  });
}
