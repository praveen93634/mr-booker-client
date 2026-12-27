import { apiClient } from "@/lib/api-client";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import type { Appointment } from "@/types/appointment";
import type { HealthStatus } from "@/types/api";
import type { Employee } from "@/types/employee";
import type {
  ActivityLogEntry,
  MetricCounter,
  RuntimeMetrics,
} from "@/types/monitoring";

export async function fetchServiceHealth(): Promise<HealthStatus> {
  const result = await apiClient.get<HealthStatus>("/health", {
    skipAuthRefresh: true,
  });
  return result.data;
}

export async function fetchRuntimeMetrics(): Promise<RuntimeMetrics> {
  const result = await apiClient.get<RuntimeMetrics>("/metrics");
  return result.data;
}

function humanizeKey(rawKey: string): string {
  return rawKey
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_.-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

export function flattenMetrics(
  metrics: RuntimeMetrics | undefined,
  prefix = ""
): MetricCounter[] {
  if (!metrics || typeof metrics !== "object") return [];
  const items: MetricCounter[] = [];

  for (const [key, value] of Object.entries(metrics)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "number" || typeof value === "string") {
      items.push({
        key: fullKey,
        label: humanizeKey(fullKey),
        value,
      });
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      items.push(...flattenMetrics(value as RuntimeMetrics, fullKey));
    }
  }

  return items;
}

export function deriveActivityLogs(
  appointments: Appointment[],
  employees: Employee[]
): ActivityLogEntry[] {
  const entries: ActivityLogEntry[] = [];

  for (const apt of appointments) {
    const serviceLabel = SERVICE_CATEGORIES[apt.serviceType].label;

    entries.push({
      id: `apt-created-${apt.id}`,
      timestamp: apt.createdAt,
      level: "info",
      category: "appointment",
      event: "Booking Created",
      description: `${apt.customerName} booked ${serviceLabel}: ${apt.problem}`,
      actor: apt.employee.name,
      reference: apt.bookingCode,
      metadata: [
        { label: "Booking Code", value: apt.bookingCode },
        { label: "Customer", value: apt.customerName },
        { label: "Phone", value: apt.customerPhone },
        { label: "Service", value: serviceLabel },
        { label: "Assigned To", value: apt.employee.name },
        { label: "Address", value: apt.address },
      ],
    });

    if (apt.startedAt) {
      entries.push({
        id: `apt-started-${apt.id}`,
        timestamp: apt.startedAt,
        level: "info",
        category: "appointment",
        event: "Job Started",
        description: `${apt.employee.name} started work for ${apt.customerName}`,
        actor: apt.employee.name,
        reference: apt.bookingCode,
        metadata: [
          { label: "Booking Code", value: apt.bookingCode },
          { label: "Technician", value: apt.employee.name },
          { label: "Customer", value: apt.customerName },
          { label: "Issue", value: apt.problem },
        ],
      });
    }

    if (apt.completedAt) {
      entries.push({
        id: `apt-completed-${apt.id}`,
        timestamp: apt.completedAt,
        level: "success",
        category: "appointment",
        event: "Job Completed",
        description: `${apt.employee.name} completed ${serviceLabel} for ${apt.customerName}`,
        actor: apt.employee.name,
        reference: apt.bookingCode,
        metadata: [
          { label: "Booking Code", value: apt.bookingCode },
          { label: "Technician", value: apt.employee.name },
          { label: "Customer", value: apt.customerName },
          { label: "Service", value: serviceLabel },
        ],
      });
    }

    if (apt.status === "cancelled") {
      entries.push({
        id: `apt-cancelled-${apt.id}`,
        timestamp: apt.updatedAt,
        level: "warning",
        category: "appointment",
        event: "Booking Cancelled",
        description: `Appointment for ${apt.customerName} was cancelled`,
        actor: apt.employee.name,
        reference: apt.bookingCode,
        metadata: [
          { label: "Booking Code", value: apt.bookingCode },
          { label: "Customer", value: apt.customerName },
          { label: "Service", value: serviceLabel },
          { label: "Address", value: apt.address },
        ],
      });
    }
  }

  for (const emp of employees) {
    const tradeLabel = SERVICE_CATEGORIES[emp.serviceType].label;
    const empCode = `EMP-${String(emp.id).padStart(3, "0")}`;

    entries.push({
      id: `emp-created-${emp.id}`,
      timestamp: emp.createdAt,
      level: emp.isActive ? "success" : "warning",
      category: "technician",
      event: emp.isActive ? "Technician Added" : "Technician Inactive",
      description: `${emp.name} (${tradeLabel}) registered on the team`,
      actor: emp.name,
      reference: empCode,
      metadata: [
        { label: "Employee ID", value: empCode },
        { label: "Name", value: emp.name },
        { label: "Service Type", value: tradeLabel },
        { label: "Phone", value: emp.phone },
        { label: "Status", value: emp.isActive ? "Active" : "Inactive" },
      ],
    });

    if (emp.lastLocationUpdatedAt) {
      entries.push({
        id: `emp-loc-${emp.id}`,
        timestamp: emp.lastLocationUpdatedAt,
        level: "info",
        category: "location",
        event: "Location Updated",
        description: emp.lastAddress
          ? `${emp.name} reported location at ${emp.lastAddress}`
          : `${emp.name} updated current location`,
        actor: emp.name,
        reference: empCode,
        metadata: [
          { label: "Employee ID", value: empCode },
          { label: "Technician", value: emp.name },
          { label: "Address", value: emp.lastAddress ?? "Location recorded" },
        ],
      });
    }
  }

  return entries.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}
