"use client";

import {
  CalendarCheck2,
  RefreshCw,
  Repeat,
  UserCheck,
  UserRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import {
  CreateAppointmentDialog,
  type AppointmentDefaultCustomer,
} from "@/features/appointments/components/create-appointment-dialog";
import { useCreateAppointment } from "@/features/appointments/hooks/use-appointments";
import { ForbiddenState } from "@/features/auth/components/permission-gate";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PERMISSIONS, SERVICE_CATEGORIES } from "@/lib/constants";
import type { CustomerFilters, DerivedCustomer } from "@/types/customer";
import { useDerivedCustomers } from "../hooks/use-customers";
import { createCustomerColumns } from "./customer-columns";
import { CustomerDetailSheet } from "./customer-detail-sheet";
import { CustomerFilterBar } from "./customer-filters";

const DEFAULT_FILTERS: CustomerFilters = {};
const EMPTY_CUSTOMERS: DerivedCustomer[] = [];

export function CustomersView() {
  const { isAdmin, hasPermission } = useAuth();
  const canCreateBooking = hasPermission(PERMISSIONS.appointmentsCreate);

  const [filters, setFilters] = useState<CustomerFilters>(DEFAULT_FILTERS);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [bookingCustomer, setBookingCustomer] =
    useState<AppointmentDefaultCustomer | null>(null);

  const customersQuery = useDerivedCustomers();
  const createAppointment = useCreateAppointment();

  const allCustomers = customersQuery.data ?? EMPTY_CUSTOMERS;

  const filteredCustomers = useMemo(() => {
    const search = filters.search?.trim().toLowerCase();
    return allCustomers.filter((customer) => {
      if (
        filters.serviceType &&
        filters.serviceType !== "all" &&
        customer.preferredServiceType !== filters.serviceType
      ) {
        return false;
      }
      if (
        filters.bookingState === "with_active" &&
        customer.activeBookings === 0
      ) {
        return false;
      }
      if (
        filters.bookingState === "repeat" &&
        customer.totalBookings < 2
      ) {
        return false;
      }
      if (search) {
        const haystack = [
          customer.name,
          customer.phone,
          customer.email ?? "",
          customer.lastAddress,
          SERVICE_CATEGORIES[customer.preferredServiceType].label,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });
  }, [allCustomers, filters]);

  const selectedCustomer: DerivedCustomer | null = useMemo(
    () => allCustomers.find((c) => c.key === selectedKey) ?? null,
    [allCustomers, selectedKey]
  );

  const stats = useMemo(() => {
    const total = allCustomers.length;
    const withActive = allCustomers.filter((c) => c.activeBookings > 0).length;
    const repeat = allCustomers.filter((c) => c.totalBookings >= 2).length;
    const totalBookings = allCustomers.reduce(
      (sum, c) => sum + c.totalBookings,
      0
    );
    return { total, withActive, repeat, totalBookings };
  }, [allCustomers]);

  const openBooking = (customer: DerivedCustomer) => {
    setBookingCustomer({
      customerId: customer.customerId,
      customerName: customer.name,
      customerPhone: customer.phone,
      customerEmail: customer.email,
      address: customer.lastAddress,
      serviceType: customer.preferredServiceType,
    });
  };

  const columns = useMemo(
    () =>
      createCustomerColumns({
        onSelect: (customer) => setSelectedKey(customer.key),
        onBook: openBooking,
      }),
    []
  );

  if (!isAdmin) {
    return (
      <ForbiddenState
        title="Admin access required"
        description="The customer directory and phone-based booking lookup are available only to administrators."
      />
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        description="View customers and click any row to see their booking history."
        badge={
          <span className="rounded-md border border-border bg-white px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            {stats.total} unique
          </span>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => void customersQuery.refetch()}
            disabled={customersQuery.isFetching}
          >
            <RefreshCw
              className={
                customersQuery.isFetching
                  ? "h-3.5 w-3.5 animate-spin"
                  : "h-3.5 w-3.5"
              }
            />
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Unique Customers"
          value={stats.total}
          caption="Clients with booking records"
          icon={UserRound}
          isLoading={customersQuery.isLoading}
        />
        <MetricCard
          label="With Active Jobs"
          value={stats.withActive}
          caption="Pending, confirmed, or in progress"
          icon={UserCheck}
          accentColor="text-emerald-600"
          isLoading={customersQuery.isLoading}
        />
        <MetricCard
          label="Repeat Clients"
          value={stats.repeat}
          caption="2 or more bookings recorded"
          icon={Repeat}
          accentColor="text-blue-600"
          isLoading={customersQuery.isLoading}
        />
        <MetricCard
          label="Total Bookings"
          value={stats.totalBookings}
          caption="Across all customer accounts"
          icon={CalendarCheck2}
          accentColor="text-foreground"
          isLoading={customersQuery.isLoading}
        />
      </div>

      {customersQuery.isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {customersQuery.error?.message ??
            "Could not load customers. Please try refreshing."}
        </div>
      ) : null}

      <DataTable
        columns={columns}
        data={filteredCustomers}
        isLoading={customersQuery.isLoading}
        pageSize={10}
        onRowClick={(customer) => setSelectedKey(customer.key)}
        emptyTitle="No matching customers"
        emptyDescription="No customer records match your current filters."
        emptyAction={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters(DEFAULT_FILTERS)}
          >
            Clear Filters
          </Button>
        }
        toolbar={
          <CustomerFilterBar
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            resultCount={filteredCustomers.length}
          />
        }
      />

      <CustomerDetailSheet
        customer={selectedCustomer}
        open={selectedKey !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedKey(null);
        }}
        onBookForCustomer={(customer) => {
          if (canCreateBooking) openBooking(customer);
        }}
      />

      <CreateAppointmentDialog
        open={bookingCustomer !== null}
        onOpenChange={(open) => {
          if (!open) setBookingCustomer(null);
        }}
        defaultCustomer={bookingCustomer ?? undefined}
        onSubmit={async (data) => {
          await createAppointment.mutateAsync(data);
        }}
        isSubmitting={createAppointment.isPending}
      />
    </div>
  );
}
