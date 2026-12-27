import type { AppointmentStatus } from "@/types/appointment";
import type { LocationSource, ServiceType } from "@/types/employee";

export const SERVICE_CATEGORIES: Record<
  ServiceType,
  { label: string; shortLabel: string; dotColor: string; description: string }
> = {
  plumbing: {
    label: "Plumbing",
    shortLabel: "Plumbing",
    dotColor: "bg-sky-500",
    description: "Leaks, pipe repairs, clogs, faucets, water heaters",
  },
  electrical: {
    label: "Electrical",
    shortLabel: "Electrical",
    dotColor: "bg-amber-500",
    description: "Wiring, switches, outlets, breakers, lighting, fans",
  },
  carpentry: {
    label: "Carpentry",
    shortLabel: "Carpentry",
    dotColor: "bg-orange-500",
    description: "Doors, locks, hinges, shelves, furniture woodwork",
  },
  appliance_repair: {
    label: "Appliance Repair",
    shortLabel: "Appliances",
    dotColor: "bg-violet-500",
    description: "AC units, refrigerators, washing machines, appliances",
  },
  general: {
    label: "General Handyman",
    shortLabel: "General",
    dotColor: "bg-teal-500",
    description: "Minor household fixes, mounting, inspections",
  },
};

export const SERVICE_CATEGORY_OPTIONS = (
  Object.entries(SERVICE_CATEGORIES) as [
    ServiceType,
    (typeof SERVICE_CATEGORIES)[ServiceType],
  ][]
).map(([value, config]) => ({
  value,
  label: config.label,
}));

export const APPOINTMENT_STATUS_CONFIG: Record<
  AppointmentStatus,
  {
    label: string;
    tone: "amber" | "blue" | "sky" | "green" | "rose" | "slate";
  }
> = {
  pending: { label: "Pending", tone: "amber" },
  confirmed: { label: "Confirmed", tone: "sky" },
  in_progress: { label: "In Progress", tone: "blue" },
  completed: { label: "Completed", tone: "green" },
  cancelled: { label: "Cancelled", tone: "rose" },
};

export const APPOINTMENT_STATUS_OPTIONS = (
  Object.entries(APPOINTMENT_STATUS_CONFIG) as [
    AppointmentStatus,
    (typeof APPOINTMENT_STATUS_CONFIG)[AppointmentStatus],
  ][]
).map(([value, config]) => ({
  value,
  label: config.label,
}));

export const LOCATION_SOURCE_LABELS: Record<LocationSource, string> = {
  employee_live_location: "Live GPS",
  last_appointment: "Last Appointment",
  employee_base: "Base Location",
  unknown: "Unknown",
};

export const PERMISSIONS = {
  monitoringRead: "monitoring:read",
  employeesRead: "employees:read",
  employeesCreate: "employees:create",
  employeesEdit: "employees:edit",
  employeesDelete: "employees:delete",
  appointmentsRead: "appointments:read",
  appointmentsCreate: "appointments:create",
  appointmentsEdit: "appointments:edit",
  appointmentsDelete: "appointments:delete",
} as const;

export const LOG_LEVEL_CONFIG = {
  info: { label: "Info", tone: "blue" as const },
  success: { label: "Success", tone: "green" as const },
  warning: { label: "Warning", tone: "amber" as const },
};

export const LOG_CATEGORY_LABELS = {
  appointment: "Appointment",
  technician: "Technician",
  location: "Location",
} as const;

export const QUERY_KEYS = {
  auth: {
    me: ["auth", "me"] as const,
  },
  health: ["health"] as const,
  metrics: ["metrics"] as const,
  appointments: {
    all: ["appointments"] as const,
    my: ["appointments", "my"] as const,
    detail: (id: number) => ["appointments", "detail", id] as const,
    byPhone: (phone: string, activeOnly: boolean) =>
      ["appointments", "by-phone", phone, activeOnly] as const,
    availability: (params: Record<string, string | number | undefined>) =>
      ["appointments", "availability", params] as const,
  },
  employees: {
    all: ["employees"] as const,
    list: (filters?: Record<string, string | boolean | undefined>) =>
      ["employees", "list", filters ?? {}] as const,
    detail: (id: number) => ["employees", "detail", id] as const,
  },
};
