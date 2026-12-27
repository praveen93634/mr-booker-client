"use client";

import { CalendarPlus, Mail, MapPin, Phone } from "lucide-react";
import {
  DetailField,
  DetailSection,
} from "@/components/shared/detail-section";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppointmentsByPhone } from "@/features/appointments/hooks/use-appointments";
import {
  APPOINTMENT_STATUS_CONFIG,
  SERVICE_CATEGORIES,
} from "@/lib/constants";
import { formatCompactDate, formatTimeRange } from "@/lib/formatters";
import type { DerivedCustomer } from "@/types/customer";

interface CustomerDetailSheetProps {
  customer: DerivedCustomer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBookForCustomer: (customer: DerivedCustomer) => void;
}

export function CustomerDetailSheet({
  customer,
  open,
  onOpenChange,
  onBookForCustomer,
}: CustomerDetailSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col p-0">
        {customer ? (
          <CustomerDetailContent
            key={customer.key}
            customer={customer}
            onClose={() => onOpenChange(false)}
            onBookForCustomer={onBookForCustomer}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

interface CustomerDetailContentProps {
  customer: DerivedCustomer;
  onClose: () => void;
  onBookForCustomer: (customer: DerivedCustomer) => void;
}

function CustomerDetailContent({
  customer,
  onClose,
  onBookForCustomer,
}: CustomerDetailContentProps) {
  const historyQuery = useAppointmentsByPhone(customer.phone, false);
  const appointments = historyQuery.data ?? [];

  return (
    <>
      <SheetHeader>
        <div className="flex items-start gap-3 pr-6">
          <UserAvatar name={customer.name} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {customer.customerId ? (
                <span className="font-mono text-xs text-muted-foreground">
                  CUST-{String(customer.customerId).padStart(3, "0")}
                </span>
              ) : null}
              <StatusBadge
                label={
                  customer.totalBookings >= 2
                    ? "Repeat"
                    : customer.activeBookings > 0
                      ? "Active"
                      : "One-time"
                }
                tone={
                  customer.totalBookings >= 2
                    ? "blue"
                    : customer.activeBookings > 0
                      ? "green"
                      : "slate"
                }
              />
            </div>
            <SheetTitle className="mt-0.5">{customer.name}</SheetTitle>
            <SheetDescription>
              Primary: {SERVICE_CATEGORIES[customer.preferredServiceType].label}
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>

      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-md border border-border bg-canvas p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Total
            </div>
            <div className="mt-1 text-lg font-semibold text-foreground tabular-nums">
              {customer.totalBookings}
            </div>
          </div>
          <div className="rounded-md border border-border bg-canvas p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Active
            </div>
            <div className="mt-1 text-lg font-semibold text-foreground tabular-nums">
              {customer.activeBookings}
            </div>
          </div>
          <div className="rounded-md border border-border bg-canvas p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Done
            </div>
            <div className="mt-1 text-lg font-semibold text-foreground tabular-nums">
              {customer.completedBookings}
            </div>
          </div>
        </div>

        <DetailSection title="Contact Details">
          <DetailField
            label="Phone"
            value={
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                {customer.phone}
              </span>
            }
          />
          <DetailField
            label="Email"
            value={
              <span className="inline-flex items-center gap-1.5 break-all">
                <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                {customer.email ?? "Not provided"}
              </span>
            }
          />
          <DetailField
            label="Latest Service Address"
            fullWidth
            value={
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                {customer.lastAddress}
              </span>
            }
          />
        </DetailSection>

        <Separator />

        <div className="space-y-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Booking History
          </h4>

          {historyQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : historyQuery.isError ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {historyQuery.error?.message ?? "Could not load booking history."}
            </div>
          ) : appointments.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No bookings found for this customer.
            </p>
          ) : (
            <ul className="space-y-2">
              {appointments.map((apt) => {
                const status = APPOINTMENT_STATUS_CONFIG[apt.status];
                const cat = SERVICE_CATEGORIES[apt.serviceType];
                return (
                  <li
                    key={apt.id}
                    className="rounded-md border border-border bg-white p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-muted-foreground">
                        {apt.bookingCode}
                      </span>
                      <StatusBadge label={status.label} tone={status.tone} />
                    </div>
                    <div className="mt-1 text-[13px] font-medium text-foreground">
                      {apt.problem}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground tabular-nums">
                      <span>{cat.shortLabel}</span>
                      <span>·</span>
                      <span>
                        {formatCompactDate(apt.slotStart)},{" "}
                        {formatTimeRange(apt.slotStart, apt.slotEnd)}
                      </span>
                      <span>·</span>
                      <span>{apt.employee.name}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <SheetFooter className="justify-between">
        <Button
          size="sm"
          onClick={() => {
            onClose();
            onBookForCustomer(customer);
          }}
        >
          <CalendarPlus className="h-3.5 w-3.5" />
          New Booking
        </Button>
        <Button variant="outline" size="sm" onClick={onClose}>
          Close
        </Button>
      </SheetFooter>
    </>
  );
}
