import type { Metadata } from "next";
import { AppointmentsView } from "@/features/appointments/components/appointments-view";

export const metadata: Metadata = {
  title: "Appointments — Mr. Booker Desk",
  description: "Manage home service bookings, assignments, and schedules.",
};

export default function AppointmentsPage() {
  return <AppointmentsView />;
}
