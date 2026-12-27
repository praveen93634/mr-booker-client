import type { Metadata } from "next";
import { LogsView } from "@/features/monitoring/components/logs-view";

export const metadata: Metadata = {
  title: "Activity Logs — Mr. Booker Desk",
  description: "Admin-only chronological record of operational activity.",
};

export default function LogsPage() {
  return <LogsView />;
}
