import type { Metadata } from "next";
import { JobTrackerView } from "@/features/tracker/components/job-tracker-view";

export const metadata: Metadata = {
  title: "Job Tracker — Mr. Booker Desk",
  description: "Track each booking from booked through completion.",
};

export default function JobTrackerPage() {
  return <JobTrackerView />;
}
