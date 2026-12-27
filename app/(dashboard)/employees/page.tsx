import type { Metadata } from "next";
import { EmployeesView } from "@/features/employees/components/employees-view";

export const metadata: Metadata = {
  title: "Employees — Mr. Booker Desk",
  description: "Manage field technicians, trades, and live availability.",
};

export default function EmployeesPage() {
  return <EmployeesView />;
}
