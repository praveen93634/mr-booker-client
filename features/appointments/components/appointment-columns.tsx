"use client";

import type { ColumnDef } from "@tanstack/react-table";
import {
  CheckCircle2,
  MapPin,
  MoreHorizontal,
  PlayCircle,
  XCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  APPOINTMENT_STATUS_CONFIG,
  SERVICE_CATEGORIES,
} from "@/lib/constants";
import { formatCompactDate, formatTimeRange } from "@/lib/formatters";
import type { Appointment } from "@/types/appointment";

interface AppointmentColumnActions {
  onSelect: (appointment: Appointment) => void;
  onStart: (id: number) => void;
  onComplete: (id: number) => void;
  onCancel: (id: number) => void;
  canUpdateStatus: (appointment: Appointment) => boolean;
  canCancel: boolean;
}

export function createAppointmentColumns({
  onSelect,
  onStart,
  onComplete,
  onCancel,
  canUpdateStatus,
  canCancel: allowCancel,
}: AppointmentColumnActions): ColumnDef<Appointment>[] {
  return [
    {
      id: "select",
      enableSorting: false,
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
        </div>
      ),
    },
    {
      accessorKey: "bookingCode",
      header: "Code",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
          {row.original.bookingCode}
        </span>
      ),
    },
    {
      accessorKey: "problem",
      header: "Issue & Customer",
      cell: ({ row }) => {
        const cat = SERVICE_CATEGORIES[row.original.serviceType];
        return (
          <div className="min-w-[220px] max-w-[300px]">
            <div className="truncate font-medium text-foreground leading-snug">
              {row.original.problem}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${cat.dotColor}`} />
              <span>{cat.shortLabel}</span>
              <span className="text-border">•</span>
              <span className="truncate">{row.original.customerName}</span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "slotStart",
      header: "Arrival Window",
      cell: ({ row }) => (
        <div className="whitespace-nowrap">
          <div className="text-[13px] font-medium text-foreground tabular-nums">
            {formatCompactDate(row.original.slotStart)}
          </div>
          <div className="text-[11px] text-muted-foreground tabular-nums">
            {formatTimeRange(row.original.slotStart, row.original.slotEnd)}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "address",
      header: "Address",
      cell: ({ row }) => (
        <div className="inline-flex max-w-[200px] items-center gap-1 text-[13px] text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{row.original.address}</span>
        </div>
      ),
    },
    {
      id: "employeeName",
      accessorFn: (row) => row.employee.name,
      header: "Technician",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <UserAvatar name={row.original.employee.name} size="sm" />
          <div className="leading-tight">
            <div className="text-[13px] text-foreground">
              {row.original.employee.name}
            </div>
            <div className="text-[10px] text-muted-foreground tabular-nums">
              {row.original.employee.phone}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const config = APPOINTMENT_STATUS_CONFIG[row.original.status];
        return <StatusBadge label={config.label} tone={config.tone} />;
      },
    },
    {
      id: "actions",
      enableSorting: false,
      header: "",
      cell: ({ row }) => {
        const apt = row.original;
        const canEditThis = canUpdateStatus(apt);
        const canStart =
          canEditThis && (apt.status === "pending" || apt.status === "confirmed");
        const canComplete = canEditThis && apt.status === "in_progress";
        const canCancel =
          allowCancel &&
          (apt.status === "pending" ||
            apt.status === "confirmed" ||
            apt.status === "in_progress");

        return (
          <div
            className="flex justify-end"
            onClick={(e) => e.stopPropagation()}
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${apt.bookingCode}`}
                >
                  <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onSelect(apt)}>
                  View & Reschedule
                </DropdownMenuItem>
                {(canStart || canComplete || canCancel) ? (
                  <DropdownMenuSeparator />
                ) : null}
                {canStart ? (
                  <DropdownMenuItem onClick={() => onStart(apt.id)}>
                    <PlayCircle className="text-blue-600" />
                    Start Job
                  </DropdownMenuItem>
                ) : null}
                {canComplete ? (
                  <DropdownMenuItem onClick={() => onComplete(apt.id)}>
                    <CheckCircle2 className="text-emerald-600" />
                    Complete Job
                  </DropdownMenuItem>
                ) : null}
                {canCancel ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onCancel(apt.id)}
                      className="text-rose-600 focus:bg-rose-50 focus:text-rose-700"
                    >
                      <XCircle />
                      Cancel Appointment
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
