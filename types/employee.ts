export type ServiceType =
  | "plumbing"
  | "electrical"
  | "carpentry"
  | "appliance_repair"
  | "general";

export type LocationSource =
  | "employee_live_location"
  | "last_appointment"
  | "employee_base"
  | "unknown";

export type SelectionStrategy = "nearest_distance" | "availability_fallback";

export interface Employee {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  serviceType: ServiceType;
  isActive: boolean;
  lastAddress: string | null;
  lastLatitude: number | null;
  lastLongitude: number | null;
  lastLocationUpdatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssignedEmployeeSummary {
  id: number;
  name: string;
  phone: string;
  serviceType: ServiceType;
}

export interface RankedAvailableEmployee extends AssignedEmployeeSummary {
  distanceKm: number | null;
  lastKnownAddress: string | null;
  locationSource: LocationSource;
  activeJobsOnDay: number;
}

export interface EmployeeFilters {
  search?: string;
  serviceType?: ServiceType | "all";
  activeOnly?: "all" | "active" | "inactive";
}

export interface CreateEmployeeInput {
  name: string;
  phone: string;
  email?: string;
  password?: string;
  serviceType: ServiceType;
  isActive?: boolean;
  lastAddress?: string;
  lastLatitude?: number;
  lastLongitude?: number;
}

export interface UpdateEmployeeStatusInput {
  isActive: boolean;
}

export interface UpdateEmployeeLocationInput {
  latitude: number;
  longitude: number;
  address?: string;
}
