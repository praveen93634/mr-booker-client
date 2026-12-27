import type { Metadata } from "next";
import { ServiceHealthView } from "@/features/monitoring/components/service-health-view";

export const metadata: Metadata = {
  title: "Service Health — Mr. Booker Desk",
  description: "Admin-only monitoring of service status and usage counters.",
};

export default function ServiceHealthPage() {
  return <ServiceHealthView />;
}
