import type { Appointment } from "@/types/appointment";
import type { DerivedCustomer } from "@/types/customer";
import type { ServiceType } from "@/types/employee";

export function deriveCustomersFromAppointments(
  appointments: Appointment[]
): DerivedCustomer[] {
  const map = new Map<
    string,
    {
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
      serviceCounts: Map<ServiceType, number>;
    }
  >();

  for (const apt of appointments) {
    const key = apt.customerPhone.trim();
    const existing = map.get(key);

    const isActive =
      apt.status === "pending" ||
      apt.status === "confirmed" ||
      apt.status === "in_progress";

    if (!existing) {
      const counts = new Map<ServiceType, number>();
      counts.set(apt.serviceType, 1);
      map.set(key, {
        customerId: apt.customerId,
        name: apt.customerName,
        phone: apt.customerPhone,
        email: apt.customerEmail,
        lastAddress: apt.address,
        totalBookings: 1,
        activeBookings: isActive ? 1 : 0,
        completedBookings: apt.status === "completed" ? 1 : 0,
        cancelledBookings: apt.status === "cancelled" ? 1 : 0,
        lastSlotStart: apt.slotStart,
        serviceCounts: counts,
      });
      continue;
    }

    existing.totalBookings += 1;
    if (isActive) existing.activeBookings += 1;
    if (apt.status === "completed") existing.completedBookings += 1;
    if (apt.status === "cancelled") existing.cancelledBookings += 1;
    if (!existing.customerId && apt.customerId) {
      existing.customerId = apt.customerId;
    }
    if (!existing.email && apt.customerEmail) {
      existing.email = apt.customerEmail;
    }
    if (
      new Date(apt.slotStart).getTime() >=
      new Date(existing.lastSlotStart).getTime()
    ) {
      existing.lastSlotStart = apt.slotStart;
      existing.lastAddress = apt.address;
      existing.name = apt.customerName;
    }
    existing.serviceCounts.set(
      apt.serviceType,
      (existing.serviceCounts.get(apt.serviceType) ?? 0) + 1
    );
  }

  return Array.from(map.entries())
    .map(([key, entry]) => {
      const sortedServices = Array.from(entry.serviceCounts.entries()).sort(
        (a, b) => b[1] - a[1]
      );
      return {
        key,
        customerId: entry.customerId,
        name: entry.name,
        phone: entry.phone,
        email: entry.email,
        lastAddress: entry.lastAddress,
        totalBookings: entry.totalBookings,
        activeBookings: entry.activeBookings,
        completedBookings: entry.completedBookings,
        cancelledBookings: entry.cancelledBookings,
        lastSlotStart: entry.lastSlotStart,
        preferredServiceType: sortedServices[0][0],
        serviceTypes: sortedServices.map(([service]) => service),
      };
    })
    .sort(
      (a, b) =>
        new Date(b.lastSlotStart).getTime() -
        new Date(a.lastSlotStart).getTime()
    );
}
