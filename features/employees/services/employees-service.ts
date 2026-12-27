import { apiClient } from "@/lib/api-client";
import { buildQueryString } from "@/lib/formatters";
import type {
  CreateEmployeeInput,
  Employee,
  ServiceType,
  UpdateEmployeeLocationInput,
  UpdateEmployeeStatusInput,
} from "@/types/employee";

export interface ListEmployeesParams {
  serviceType?: ServiceType | "all";
  activeOnly?: boolean;
}

export async function fetchEmployees(
  params: ListEmployeesParams = {}
): Promise<Employee[]> {
  const qs = buildQueryString({
    serviceType: params.serviceType,
    activeOnly: params.activeOnly ? true : undefined,
  });
  const result = await apiClient.get<Employee[]>(`/api/employees${qs}`);
  return result.data;
}

export async function fetchEmployeeById(id: number): Promise<Employee> {
  const result = await apiClient.get<Employee>(`/api/employees/${id}`);
  return result.data;
}

export async function createEmployeeApi(
  input: CreateEmployeeInput
): Promise<Employee> {
  const result = await apiClient.post<Employee, CreateEmployeeInput>(
    "/api/employees",
    input
  );
  return result.data;
}

export async function updateEmployeeStatusApi(
  id: number,
  input: UpdateEmployeeStatusInput
): Promise<Employee> {
  const result = await apiClient.patch<Employee, UpdateEmployeeStatusInput>(
    `/api/employees/${id}/status`,
    input
  );
  return result.data;
}

export async function updateEmployeeLocationApi(
  id: number,
  input: UpdateEmployeeLocationInput
): Promise<Employee> {
  const result = await apiClient.patch<Employee, UpdateEmployeeLocationInput>(
    `/api/employees/${id}/location`,
    input
  );
  return result.data;
}

export async function deleteEmployeeApi(
  id: number
): Promise<{ message: string }> {
  const result = await apiClient.delete<Record<string, unknown>>(
    `/api/employees/${id}`
  );
  return { message: result.message };
}
