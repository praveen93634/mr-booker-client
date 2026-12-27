import type {
  AssignedEmployeeSummary,
  LocationSource,
  RankedAvailableEmployee,
  SelectionStrategy,
  ServiceType,
} from "./employee";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface NotificationRecord {
  id: number;
  appointmentId: number;
  channel: "sms" | "email";
  recipientRole: "customer" | "technician";
  recipient: string;
  subject: string | null;
  message: string;
  status: "pending" | "sent" | "failed";
  sentAt: string | null;
  createdAt: string;
}

export interface AssignmentDetails {
  selectionStrategy: SelectionStrategy;
  distanceKm: number | null;
  lastKnownAddress: string | null;
  locationSource: LocationSource;
}

export interface Appointment {
  id: number;
  bookingCode: string;
  customerId: number | null;
  employeeId: number;
  serviceType: ServiceType;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  address: string;
  latitude: number | null;
  longitude: number | null;
  problem: string;
  slotStart: string;
  slotEnd: string;
  startedAt: string | null;
  completedAt: string | null;
  status: AppointmentStatus;
  idempotencyKey: string | null;
  createdAt: string;
  updatedAt: string;
  employee: AssignedEmployeeSummary;
}

export interface AppointmentFilters {
  search?: string;
  status?: AppointmentStatus | "all";
  serviceType?: ServiceType | "all";
  employeeId?: number | "all";
}

export interface AvailabilityQuery {
  serviceType: ServiceType;
  slotStart: string;
  slotEnd?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

export interface AvailabilityResult {
  serviceType: ServiceType;
  slotStart: string;
  slotEnd: string;
  available: boolean;
  availableCount: number;
  selectionStrategy: SelectionStrategy;
  availableEmployees: RankedAvailableEmployee[];
}

export interface CreateAppointmentInput {
  serviceType: ServiceType;
  customerId?: number | null;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  problem: string;
  slotStart: string;
  slotEnd?: string;
  idempotencyKey?: string;
}

export interface CreateAppointmentResult {
  appointment: Appointment;
  assignment: AssignmentDetails;
  notifications: NotificationRecord[];
  replayed: boolean;
}

export interface RescheduleAppointmentInput {
  customerPhone?: string;
  slotStart: string;
  slotEnd?: string;
}

export interface CancelAppointmentResult {
  appointment: Appointment;
  notifications: NotificationRecord[];
}
