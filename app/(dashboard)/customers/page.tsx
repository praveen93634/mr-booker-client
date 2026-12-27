import type { Metadata } from "next";
import { CustomersView } from "@/features/customers/components/customers-view";

export const metadata: Metadata = {
  title: "Customers — Mr. Booker Desk",
  description: "Manage residential and commercial home service clients.",
};

export default function CustomersPage() {
  return <CustomersView />;
}
