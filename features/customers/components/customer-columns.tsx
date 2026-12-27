"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { MapPin, MoreHorizontal } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { formatCompactDate } from "@/lib/formatters";
import type { DerivedCustomer } from "@/types/customer";

interface CustomerColumnActions {
  onSelect: (customer: DerivedCustomer) => void;
  onBook: (customer: DerivedCustomer) => void;
}

export function createCustomerColumns({
  onSelect,
  onBook,
}: CustomerColumnActions): ColumnDef<DerivedCustomer>[] {
  return [
    {
      accessorKey: "name",
      header: "Customer",
      cell: ({ row }) => {
        const customer = row.original;
        return (
          <div className="flex min-w-[210px] items-center gap-2.5">
            <UserAvatar name={customer.name} size="md" />
            <div className="min-w-0">
              <div className="truncate font-medium text-foreground">
                {customer.name}
              </div>
              <div className="truncate text-xs text-muted-foreground tabular-nums">
                {customer.phone}
                {customer.email ? ` · ${customer.email}` : ""}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "lastAddress",
      header: "Latest Address",
      cell: ({ row }) => (
        <div className="inline-flex max-w-[220px] items-center gap-1 text-[13px] text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{row.original.lastAddress}</span>
        </div>
      ),
    },
    {
      accessorKey: "preferredServiceType",
      header: "Primary Service",
      cell: ({ row }) => {
        const cat = SERVICE_CATEGORIES[row.original.preferredServiceType];
        return (
          <div className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-foreground">
            <span className={`h-1.5 w-1.5 rounded-full ${cat.dotColor}`} />
            <span>{cat.label}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "totalBookings",
      header: "Bookings",
      cell: ({ row }) => (
        <div className="whitespace-nowrap tabular-nums">
          <span className="font-medium text-foreground">
            {row.original.totalBookings}
          </span>
          {row.original.activeBookings > 0 ? (
            <span className="ml-1.5 text-[11px] text-blue-600">
              ({row.original.activeBookings} active)
            </span>
          ) : null}
        </div>
      ),
    },
    {
      accessorKey: "completedBookings",
      header: "Completed",
      cell: ({ row }) => (
        <span className="text-muted-foreground tabular-nums">
          {row.original.completedBookings}
        </span>
      ),
    },
    {
      accessorKey: "lastSlotStart",
      header: "Last Visit",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-[13px] text-muted-foreground tabular-nums">
          {formatCompactDate(row.original.lastSlotStart)}
        </span>
      ),
    },
    {
      id: "segment",
      enableSorting: false,
      header: "Segment",
      cell: ({ row }) => {
        const c = row.original;
        if (c.totalBookings >= 2) {
          return <StatusBadge label="Repeat" tone="blue" />;
        }
        if (c.activeBookings > 0) {
          return <StatusBadge label="Active" tone="green" />;
        }
        return <StatusBadge label="One-time" tone="slate" />;
      },
    },
    {
      id: "actions",
      enableSorting: false,
      header: "",
      cell: ({ row }) => {
        const customer = row.original;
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
                  aria-label={`Actions for ${customer.name}`}
                >
                  <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onSelect(customer)}>
                  View Booking History
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBook(customer)}>
                  New Appointment
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
