"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Radar, Sparkles } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SERVICE_CATEGORY_OPTIONS } from "@/lib/constants";
import {
  formatDistance,
  localDateTimeToIso,
  toLocalDateTimeInputValue,
} from "@/lib/formatters";
import type {
  AvailabilityResult,
  CreateAppointmentInput,
} from "@/types/appointment";
import type { ServiceType } from "@/types/employee";
import { useCheckAvailability } from "../hooks/use-appointments";
import {
  createAppointmentFormSchema,
  type CreateAppointmentFormValues,
} from "../schemas/appointment.schema";

export interface AppointmentDefaultCustomer {
  customerId?: number | null;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string | null;
  address?: string;
  serviceType?: ServiceType;
}

interface CreateAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateAppointmentInput) => Promise<void>;
  isSubmitting?: boolean;
  defaultCustomer?: AppointmentDefaultCustomer;
}

function getDefaultSlotStart(): string {
  const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return toLocalDateTimeInputValue(d.toISOString());
}

function getDefaultSlotEnd(): string {
  const d = new Date(Date.now() + 3 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return toLocalDateTimeInputValue(d.toISOString());
}

export function CreateAppointmentDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
  defaultCustomer,
}: CreateAppointmentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        {open ? (
          <CreateAppointmentForm
            key={defaultCustomer?.customerPhone ?? "new"}
            defaultCustomer={defaultCustomer}
            onClose={() => onOpenChange(false)}
            onSubmit={onSubmit}
            isSubmitting={isSubmitting}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

interface CreateAppointmentFormProps {
  defaultCustomer?: AppointmentDefaultCustomer;
  onClose: () => void;
  onSubmit: (data: CreateAppointmentInput) => Promise<void>;
  isSubmitting: boolean;
}

function CreateAppointmentForm({
  defaultCustomer,
  onClose,
  onSubmit,
  isSubmitting,
}: CreateAppointmentFormProps) {
  const [availability, setAvailability] = useState<AvailabilityResult | null>(
    null
  );
  const checkAvailability = useCheckAvailability();

  const form = useForm<CreateAppointmentFormValues>({
    resolver: zodResolver(createAppointmentFormSchema),
    defaultValues: {
      serviceType: defaultCustomer?.serviceType ?? "plumbing",
      customerName: defaultCustomer?.customerName ?? "",
      customerPhone: defaultCustomer?.customerPhone ?? "",
      customerEmail: defaultCustomer?.customerEmail ?? "",
      address: defaultCustomer?.address ?? "",
      latitude: "",
      longitude: "",
      problem: "",
      slotStart: getDefaultSlotStart(),
      slotEnd: getDefaultSlotEnd(),
    },
  });

  const handleCheckAvailability = async () => {
    form.clearErrors("root");
    const values = form.getValues();
    const startIso = localDateTimeToIso(values.slotStart);
    const endIso = values.slotEnd ? localDateTimeToIso(values.slotEnd) : undefined;
    if (!startIso) {
      form.setError("slotStart", {
        message: "Pick a valid arrival start time first.",
      });
      return;
    }

    const latNum = values.latitude.trim() ? Number(values.latitude) : undefined;
    const lngNum = values.longitude.trim()
      ? Number(values.longitude)
      : undefined;

    try {
      const result = await checkAvailability.mutateAsync({
        serviceType: values.serviceType,
        slotStart: startIso,
        slotEnd: endIso ?? undefined,
        address: values.address.trim() || undefined,
        latitude: latNum,
        longitude: lngNum,
      });
      setAvailability(result);
    } catch (err) {
      setAvailability(null);
      form.setError("root", {
        message:
          err instanceof Error ? err.message : "Availability lookup failed.",
      });
    }
  };

  const handleFormSubmit = async (values: CreateAppointmentFormValues) => {
    form.clearErrors("root");
    const startIso = localDateTimeToIso(values.slotStart);
    const endIso = values.slotEnd ? localDateTimeToIso(values.slotEnd) : undefined;
    if (!startIso) {
      form.setError("slotStart", { message: "Select a valid start time." });
      return;
    }

    try {
      await onSubmit({
        serviceType: values.serviceType,
        customerId: defaultCustomer?.customerId ?? undefined,
        customerName: values.customerName.trim(),
        customerPhone: values.customerPhone.trim(),
        customerEmail: values.customerEmail.trim() || undefined,
        address: values.address.trim(),
        latitude: values.latitude.trim()
          ? Number(values.latitude)
          : undefined,
        longitude: values.longitude.trim()
          ? Number(values.longitude)
          : undefined,
        problem: values.problem.trim(),
        slotStart: startIso,
        slotEnd: endIso ?? undefined,
      });
      onClose();
    } catch (err) {
      form.setError("root", {
        message:
          err instanceof Error ? err.message : "Failed to book appointment.",
      });
    }
  };

  const rootError = form.formState.errors.root?.message;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Book Appointment</DialogTitle>
        <DialogDescription>
          Automatically assigns the nearest available technician.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleFormSubmit)}
          className="space-y-4"
          noValidate
        >
          {rootError ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {rootError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="serviceType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service Type *</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={(v) => {
                      field.onChange(v as ServiceType);
                      setAvailability(null);
                    }}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {SERVICE_CATEGORY_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customerPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Customer Phone *</FormLabel>
                  <FormControl>
                    <Input placeholder="+919812345678" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Customer Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Arun Kumar" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customerEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Customer Email (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="arun@example.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="problem"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Problem Description *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g. Kitchen sink pipe leaking under cabinet"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Service Address *</FormLabel>
                  <FormControl>
                    <Input placeholder="Kolathur, Chennai" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="latitude"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Latitude (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      placeholder="13.124"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="longitude"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Longitude (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      placeholder="80.2121"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="slotStart"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slot Start *</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setAvailability(null);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="slotEnd"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slot End (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setAvailability(null);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-2.5 rounded-lg border border-border bg-canvas p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Radar className="h-3.5 w-3.5 text-blue-600" />
                <span>Nearest Technician Check</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCheckAvailability}
                disabled={checkAvailability.isPending}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {checkAvailability.isPending
                  ? "Checking..."
                  : "Check Availability"}
              </Button>
            </div>

            {availability ? (
              availability.available &&
              availability.availableEmployees.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <StatusBadge
                      label={`${availability.availableCount} available`}
                      tone="green"
                    />
                  </div>
                  <ul className="divide-y divide-border/70 rounded-md border border-border bg-white">
                    {availability.availableEmployees
                      .slice(0, 4)
                      .map((emp, idx) => (
                        <li
                          key={emp.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-foreground">
                              {idx === 0 ? "★ " : ""}
                              {emp.name}{" "}
                              <span className="font-normal text-muted-foreground">
                                ({emp.activeJobsOnDay} today)
                              </span>
                            </div>
                            <div className="inline-flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span>
                                {emp.lastKnownAddress ?? "No address"}
                              </span>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] font-medium text-foreground tabular-nums">
                            {formatDistance(emp.distanceKm)}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
              ) : (
                <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  No technicians are free for this service and arrival window.
                </div>
              )
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Optional: check available technicians for this time slot.
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || form.formState.isSubmitting}
            >
              {isSubmitting || form.formState.isSubmitting
                ? "Booking..."
                : "Book Appointment"}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
}
