import type { ServiceType } from "./employee";

export interface DerivedCustomer {
  key: string;
  customerId: number | null;
  name: string;
  phone: string;
  email: string | null;
  lastAddress: string;
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  lastSlotStart: string;
  preferredServiceType: ServiceType;
  serviceTypes: ServiceType[];
}

export interface CustomerFilters {
  search?: string;
  serviceType?: ServiceType | "all";
  bookingState?: "all" | "with_active" | "repeat";
}
