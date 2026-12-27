"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Calendar,
  Clock,
  Mail,
  MapPin,
  Phone,
  Power,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  DetailField,
  DetailSection,
} from "@/components/shared/detail-section";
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
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { formatDateTime, formatRelativeTime } from "@/lib/formatters";
import type { UpdateEmployeeLocationInput } from "@/types/employee";
import {
  updateEmployeeLocationFormSchema,
  type UpdateEmployeeLocationFormValues,
} from "../schemas/employee.schema";
import type { EmployeeRow } from "./employee-columns";

interface EmployeeDetailSheetProps {
  employee: EmployeeRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleActive: (id: number, nextActive: boolean) => Promise<void>;
  onUpdateLocation: (
    id: number,
    data: UpdateEmployeeLocationInput
  ) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
  canEdit?: boolean;
  canDelete?: boolean;
  isUpdating?: boolean;
}

export function EmployeeDetailSheet({
  employee,
  open,
  onOpenChange,
  onToggleActive,
  onUpdateLocation,
  onDelete,
  canEdit = true,
  canDelete = false,
  isUpdating = false,
}: EmployeeDetailSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col p-0">
        {employee ? (
          <EmployeeDetailContent
            key={`${employee.id}-${employee.updatedAt}`}
            employee={employee}
            onToggleActive={onToggleActive}
            onUpdateLocation={onUpdateLocation}
            onDelete={onDelete}
            canEdit={canEdit}
            canDelete={canDelete}
            onClose={() => onOpenChange(false)}
            isUpdating={isUpdating}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

interface EmployeeDetailContentProps {
  employee: EmployeeRow;
  onToggleActive: (id: number, nextActive: boolean) => Promise<void>;
  onUpdateLocation: (
    id: number,
    data: UpdateEmployeeLocationInput
  ) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
  canEdit: boolean;
  canDelete: boolean;
  onClose: () => void;
  isUpdating: boolean;
}

function EmployeeDetailContent({
  employee,
  onToggleActive,
  onUpdateLocation,
  onDelete,
  canEdit,
  canDelete,
  onClose,
  isUpdating,
}: EmployeeDetailContentProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const form = useForm<UpdateEmployeeLocationFormValues>({
    resolver: zodResolver(updateEmployeeLocationFormSchema),
    defaultValues: {
      latitude:
        employee.lastLatitude !== null ? String(employee.lastLatitude) : "",
      longitude:
        employee.lastLongitude !== null ? String(employee.lastLongitude) : "",
      address: employee.lastAddress ?? "",
    },
  });

  const trade = SERVICE_CATEGORIES[employee.serviceType];

  const handleLocationSubmit = async (
    values: UpdateEmployeeLocationFormValues
  ) => {
    form.clearErrors("root");
    try {
      await onUpdateLocation(employee.id, {
        latitude: Number(values.latitude),
        longitude: Number(values.longitude),
        address: values.address.trim() || undefined,
      });
    } catch (err) {
      form.setError("root", {
        message:
          err instanceof Error ? err.message : "Failed to update location.",
      });
    }
  };

  const rootError = form.formState.errors.root?.message;

  return (
    <>
      <SheetHeader>
        <div className="flex items-start gap-3 pr-6">
          <UserAvatar name={employee.name} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">
                EMP-{String(employee.id).padStart(3, "0")}
              </span>
              <StatusBadge
                label={employee.isActive ? "Active" : "Inactive"}
                tone={employee.isActive ? "green" : "slate"}
              />
            </div>
            <SheetTitle className="mt-0.5">{employee.name}</SheetTitle>
            <SheetDescription>{trade.label}</SheetDescription>
          </div>
        </div>
      </SheetHeader>

      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-md border border-border bg-canvas p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Active Jobs
            </div>
            <div className="mt-1 text-lg font-semibold text-foreground tabular-nums">
              {employee.activeJobs}
            </div>
          </div>
          <div className="rounded-md border border-border bg-canvas p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Completed
            </div>
            <div className="mt-1 text-lg font-semibold text-foreground tabular-nums">
              {employee.completedJobs}
            </div>
          </div>
        </div>

        {canEdit ? (
          <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3">
            <div>
              <div className="text-xs font-semibold text-foreground">
                Dispatch Availability
              </div>
              <div className="text-[11px] text-muted-foreground">
                {employee.isActive
                  ? "Available to receive new bookings"
                  : "Paused from receiving new bookings"}
              </div>
            </div>
            <Button
              type="button"
              variant={employee.isActive ? "outline" : "default"}
              size="sm"
              disabled={isUpdating}
              onClick={() => onToggleActive(employee.id, !employee.isActive)}
            >
              <Power className="h-3.5 w-3.5" />
              {employee.isActive ? "Set Inactive" : "Set Active"}
            </Button>
          </div>
        ) : null}

        <Separator />

        <DetailSection title="Contact & Metadata">
          <DetailField
            label="Phone"
            value={
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                {employee.phone}
              </span>
            }
          />
          <DetailField label="Service Trade" value={trade.label} />
          <DetailField
            label="Login Email"
            fullWidth
            value={
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                {employee.email ?? "No linked account"}
              </span>
            }
          />
          <DetailField
            label="Location Updated"
            value={
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                {formatRelativeTime(employee.lastLocationUpdatedAt)}
              </span>
            }
          />
          <DetailField
            label="Added On"
            value={
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                {formatDateTime(employee.createdAt)}
              </span>
            }
          />
          <DetailField
            label="Last Known Address"
            fullWidth
            value={
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                {employee.lastAddress ?? "Not reported"}
              </span>
            }
          />
        </DetailSection>

        {canEdit ? (
          <>
            <Separator />

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleLocationSubmit)}
                className="space-y-3"
                noValidate
              >
                <div className="space-y-0.5">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Update Location
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    Keep this technician&apos;s current location up to date for
                    closer assignments.
                  </p>
                </div>

                {rootError ? (
                  <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {rootError}
                  </div>
                ) : null}

                <div className="grid grid-cols-2 gap-2.5">
                  <FormField
                    control={form.control}
                    name="latitude"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Latitude *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="any"
                            placeholder="13.1187"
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
                        <FormLabel>Longitude *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="any"
                            placeholder="80.2337"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Locality / Address (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Perambur, Chennai" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={isUpdating || form.formState.isSubmitting}
                  className="w-full"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {isUpdating || form.formState.isSubmitting
                    ? "Saving..."
                    : "Save Location"}
                </Button>
              </form>
            </Form>
          </>
        ) : null}
      </div>

      <SheetFooter className="justify-between">
        {canDelete && onDelete ? (
          confirmDelete ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isUpdating}
                onClick={async () => {
                  await onDelete(employee.id);
                  onClose();
                }}
              >
                Confirm Delete
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUpdating}
              onClick={() => setConfirmDelete(true)}
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete / Deactivate
            </Button>
          )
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
