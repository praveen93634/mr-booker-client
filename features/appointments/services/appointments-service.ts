import { apiClient } from "@/lib/api-client";
import { buildQueryString } from "@/lib/formatters";
import type {
  Appointment,
  AvailabilityQuery,
  AvailabilityResult,
  CancelAppointmentResult,
  CreateAppointmentInput,
  CreateAppointmentResult,
  RescheduleAppointmentInput,
} from "@/types/appointment";

export async function fetchAppointments(): Promise<Appointment[]> {
  const result = await apiClient.get<Appointment[]>("/api/appointments");
  return result.data;
}

export async function fetchMyAppointments(): Promise<Appointment[]> {
  const result = await apiClient.get<Appointment[]>("/api/appointments/my");
  return result.data;
}

export async function fetchAppointmentById(id: number): Promise<Appointment> {
  const result = await apiClient.get<Appointment>(`/api/appointments/${id}`);
  return result.data;
}

export async function fetchAppointmentsByPhone(
  customerPhone: string,
  activeOnly = false
): Promise<Appointment[]> {
  const qs = buildQueryString({ customerPhone, activeOnly });
  const result = await apiClient.get<Appointment[]>(
    `/api/appointments/by-phone${qs}`
  );
  return result.data;
}

export async function checkAvailabilityApi(
  query: AvailabilityQuery
): Promise<AvailabilityResult> {
  const qs = buildQueryString({
    serviceType: query.serviceType,
    slotStart: query.slotStart,
    slotEnd: query.slotEnd,
    address: query.address,
    latitude: query.latitude,
    longitude: query.longitude,
  });
  const result = await apiClient.get<AvailabilityResult>(
    `/api/appointments/availability${qs}`
  );
  return result.data;
}

export async function createAppointmentApi(
  input: CreateAppointmentInput
): Promise<CreateAppointmentResult> {
  const result = await apiClient.post<
    CreateAppointmentResult,
    CreateAppointmentInput
  >("/api/appointments", input);
  return result.data;
}

export async function rescheduleAppointmentApi(
  id: number,
  input: RescheduleAppointmentInput
): Promise<Appointment> {
  const result = await apiClient.patch<
    Appointment | { appointment: Appointment },
    RescheduleAppointmentInput
  >(`/api/appointments/${id}/reschedule`, input);
  return "appointment" in result.data ? result.data.appointment : result.data;
}

export async function startAppointmentApi(id: number): Promise<Appointment> {
  const result = await apiClient.patch<
    Appointment | { appointment: Appointment }
  >(`/api/appointments/${id}/start`);
  return "appointment" in result.data ? result.data.appointment : result.data;
}

export async function completeAppointmentApi(id: number): Promise<Appointment> {
  const result = await apiClient.patch<
    Appointment | { appointment: Appointment }
  >(`/api/appointments/${id}/complete`);
  return "appointment" in result.data ? result.data.appointment : result.data;
}

export async function cancelAppointmentApi(
  id: number
): Promise<CancelAppointmentResult> {
  const result = await apiClient.patch<CancelAppointmentResult>(
    `/api/appointments/${id}/cancel`
  );
  return result.data;
}
