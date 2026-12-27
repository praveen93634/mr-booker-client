import type { Appointment } from "./appointment";
import type { Employee, ServiceType } from "./employee";

export interface ServiceBreakdownItem {
  serviceType: ServiceType;
  label: string;
  total: number;
  completed: number;
  inProgress: number;
  confirmed: number;
}

export interface DerivedDashboardSummary {
  metrics: {
    totalAppointments: number;
    todayAppointments: number;
    inProgressCount: number;
    confirmedCount: number;
    completedCount: number;
    cancelledCount: number;
    totalEmployees: number;
    activeEmployees: number;
    inactiveEmployees: number;
    completionRate: number;
  };
  serviceBreakdown: ServiceBreakdownItem[];
  recentAppointments: Appointment[];
  roster: Employee[];
}
