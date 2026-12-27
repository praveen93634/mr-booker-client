import {
  Activity,
  CalendarCheck2,
  LayoutGrid,
  Route,
  ScrollText,
  UserCircle2,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/types/auth";

export interface NavItem {
  label: string;
  employeeLabel?: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  requiredPermission?: Permission;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Workspace",
    items: [
      {
        label: "Overview",
        href: "/",
        icon: LayoutGrid,
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        label: "Appointments",
        employeeLabel: "My Jobs",
        href: "/appointments",
        icon: CalendarCheck2,
        requiredPermission: "appointments:read",
      },
      {
        label: "Job Tracker",
        href: "/tracker",
        icon: Route,
        requiredPermission: "appointments:read",
      },
      {
        label: "Customers",
        href: "/customers",
        icon: UserRound,
        adminOnly: true,
        requiredPermission: "appointments:read",
      },
      {
        label: "Employees",
        employeeLabel: "My Profile",
        href: "/employees",
        icon: Users,
        requiredPermission: "employees:read",
      },
    ],
  },
  {
    title: "Administration",
    items: [
      {
        label: "Service Health",
        href: "/health-status",
        icon: Activity,
        adminOnly: true,
        requiredPermission: "monitoring:read",
      },
      {
        label: "Activity Logs",
        href: "/logs",
        icon: ScrollText,
        adminOnly: true,
        requiredPermission: "monitoring:read",
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        label: "Profile",
        href: "/profile",
        icon: UserCircle2,
      },
    ],
  },
];

export const ROUTE_LABELS: Record<string, string> = {
  "/": "Overview",
  "/appointments": "Appointments",
  "/tracker": "Job Tracker",
  "/customers": "Customers",
  "/employees": "Employees",
  "/health-status": "Service Health",
  "/logs": "Activity Logs",
  "/profile": "Profile",
  "/login": "Sign In",
};
