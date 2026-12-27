"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  PlayCircle,
  XCircle,
} from "lucide-react";
import { useForm } from "react-hook-form";
import {
  DetailField,
  DetailSection,
} from "@/components/shared/detail-section";
import { JobLifecycleTracker } from "@/components/shared/job-lifecycle-tracker";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  APPOINTMENT_STATUS_CONFIG,
  SERVICE_CATEGORIES,
} from "@/lib/constants";
import {
  formatDateTime,
  formatTimeRange,
  localDateTimeToIso,
  toLocalDateTimeInputValue,
} from "@/lib/formatters";
import type {
  Appointment,
  RescheduleAppointmentInput,
} from "@/types/appointment";
import {
  rescheduleAppointmentFormSchema,
  type RescheduleAppointmentFormValues,
} from "../schemas/appointment.schema";

interface AppointmentDetailSheetProps {
  appointment: Appointment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReschedule: (id: number, data: RescheduleAppointmentInput) => Promise<void>;
  onStart: (id: number) => Promise<void>;
  onComplete: (id: number) => Promise<void>;
  onCancel: (id: number) => Promise<void>;
  canUpdateStatus?: boolean;
  canReschedule?: boolean;
  canCancel?: boolean;
  isMutating?: boolean;
}

export function AppointmentDetailSheet({
  appointment,
  open,
  onOpenChange,
  onReschedule,
  onStart,
  onComplete,
  onCancel,
  canUpdateStatus = true,
  canReschedule = false,
  canCancel = false,
  isMutating = false,
}: AppointmentDetailSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col p-0">
        {appointment ? (
          <AppointmentDetailContent
            key={`${appointment.id}-${appointment.updatedAt}`}
            appointment={appointment}
            onReschedule={onReschedule}
            onStart={onStart}
            onComplete={onComplete}
            onCancel={onCancel}
            canUpdateStatus={canUpdateStatus}
            canReschedule={canReschedule}
            canCancel={canCancel}
            onClose={() => onOpenChange(false)}
            isMutating={isMutating}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

interface AppointmentDetailContentProps {
  appointment: Appointment;
  onReschedule: (id: number, data: RescheduleAppointmentInput) => Promise<void>;
  onStart: (id: number) => Promise<void>;
  onComplete: (id: number) => Promise<void>;
  onCancel: (id: number) => Promise<void>;
  canUpdateStatus: boolean;
  canReschedule: boolean;
  canCancel: boolean;
  onClose: () => void;
  isMutating: boolean;
}

function AppointmentDetailContent({
  appointment,
  onReschedule,
  onStart,
  onComplete,
  onCancel,
  canUpdateStatus,
  canReschedule: allowReschedule,
  canCancel: allowCancel,
  onClose,
  isMutating,
}: AppointmentDetailContentProps) {
  const form = useForm<RescheduleAppointmentFormValues>({
    resolver: zodResolver(rescheduleAppointmentFormSchema),
    defaultValues: {
      slotStart: toLocalDateTimeInputValue(appointment.slotStart),
      slotEnd: toLocalDateTimeInputValue(appointment.slotEnd),
    },
  });

  const statusConfig = APPOINTMENT_STATUS_CONFIG[appointment.status];
  const category = SERVICE_CATEGORIES[appointment.serviceType];

  const canStart =
    canUpdateStatus &&
    (appointment.status === "pending" || appointment.status === "confirmed");
  const canComplete = canUpdateStatus && appointment.status === "in_progress";
  const canReschedule =
    allowReschedule &&
    (appointment.status === "pending" || appointment.status === "confirmed");
  const canCancel =
    allowCancel &&
    (appointment.status === "pending" ||
      appointment.status === "confirmed" ||
      appointment.status === "in_progress");

  const handleReschedule = async (values: RescheduleAppointmentFormValues) => {
    form.clearErrors("root");
    const startIso = localDateTimeToIso(values.slotStart);
    const endIso = values.slotEnd
      ? localDateTimeToIso(values.slotEnd)
      : undefined;

    if (!startIso) {
      form.setError("slotStart", {
        message: "Please select a valid new start time.",
      });
      return;
    }

    try {
      await onReschedule(appointment.id, {
        slotStart: startIso,
        slotEnd: endIso ?? undefined,
      });
    } catch (err) {
      form.setError("root", {
        message:
          err instanceof Error
            ? err.message
            : "Could not reschedule appointment.",
      });
    }
  };

  const rootError = form.formState.errors.root?.message;

  return (
    <>
      <SheetHeader>
        <div className="flex items-center gap-2 pr-6">
          <span className="font-mono text-xs font-medium text-muted-foreground">
            {appointment.bookingCode}
          </span>
          <StatusBadge label={statusConfig.label} tone={statusConfig.tone} />
        </div>
        <SheetTitle className="mt-1">{appointment.problem}</SheetTitle>
        <SheetDescription>{category.label}</SheetDescription>
      </SheetHeader>

      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
        <div className="rounded-lg border border-border bg-canvas/70 px-3 pt-4 pb-2.5">
          <JobLifecycleTracker
            status={appointment.status}
            technicianName={appointment.employee.name}
            createdAt={appointment.createdAt}
            startedAt={appointment.startedAt}
            completedAt={appointment.completedAt}
            compact
          />
        </div>

        {canStart || canComplete ? (
          <div className="flex flex-wrap gap-2 rounded-lg border border-border bg-canvas p-3">
            {canStart ? (
              <Button
                size="sm"
                disabled={isMutating}
                onClick={() => onStart(appointment.id)}
              >
                <PlayCircle className="h-3.5 w-3.5" />
                Start Job
              </Button>
            ) : null}
            {canComplete ? (
              <Button
                size="sm"
                disabled={isMutating}
                onClick={() => onComplete(appointment.id)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Complete Job
              </Button>
            ) : null}
            <div className="w-full text-[11px] text-muted-foreground">
              {canStart
                ? "Mark this job as started once the technician arrives."
                : "Mark this job finished so the technician is available again."}
            </div>
          </div>
        ) : null}

        <DetailSection title="Assigned Technician">
          <DetailField
            label="Technician"
            fullWidth
            value={
              <div className="flex items-center gap-2.5">
                <UserAvatar name={appointment.employee.name} size="md" />
                <div>
                  <div className="text-[13px] font-medium text-foreground">
                    {appointment.employee.name}
                  </div>
                  <div className="text-xs font-normal text-muted-foreground tabular-nums">
                    {appointment.employee.phone} · EMP-
                    {String(appointment.employee.id).padStart(3, "0")}
                  </div>
                </div>
              </div>
            }
          />
        </DetailSection>

        <Separator />

        <DetailSection title="Schedule & Timestamps">
          <DetailField
            label="Arrival Window"
            fullWidth
            value={
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                {formatDateTime(appointment.slotStart)} (
                {formatTimeRange(appointment.slotStart, appointment.slotEnd)})
              </span>
            }
          />
          <DetailField
            label="Started At"
            value={
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                {formatDateTime(appointment.startedAt)}
              </span>
            }
          />
          <DetailField
            label="Completed At"
            value={
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                {formatDateTime(appointment.completedAt)}
              </span>
            }
          />
        </DetailSection>

        {canReschedule ? (
          <>
            <Separator />
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleReschedule)}
                className="space-y-3"
                noValidate
              >
                <div className="space-y-0.5">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Reschedule Appointment
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    Keeps the same technician if free or reassigns to the nearest
                    available technician.
                  </p>
                </div>

                {rootError ? (
                  <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {rootError}
                  </div>
                ) : null}

                <div className="grid grid-cols-1 gap-2.5">
                  <FormField
                    control={form.control}
                    name="slotStart"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>New Start *</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} />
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
                        <FormLabel>New End (Optional)</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  disabled={isMutating || form.formState.isSubmitting}
                  className="w-full"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  {isMutating || form.formState.isSubmitting
                    ? "Rescheduling..."
                    : "Save New Time Window"}
                </Button>
              </form>
            </Form>
          </>
        ) : null}

        <Separator />

        <DetailSection title="Customer Information">
          <DetailField label="Customer Name" value={appointment.customerName} />
          <DetailField
            label="Phone"
            value={
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                {appointment.customerPhone}
              </span>
            }
          />
          <DetailField
            label="Email"
            fullWidth
            value={
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                {appointment.customerEmail ?? "Not provided"}
              </span>
            }
          />
          <DetailField
            label="Service Address"
            fullWidth
            value={
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                {appointment.address}
              </span>
            }
          />
        </DetailSection>
      </div>

      <SheetFooter className="justify-between">
        {canCancel ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isMutating}
            onClick={async () => {
              await onCancel(appointment.id);
              onClose();
            }}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel Booking
          </Button>
        ) : (
          <span />
        )}
        <Button variant="outline" size="sm" onClick={onClose}>
          Close
        </Button>
      </SheetFooter>
    </>
  );
}
