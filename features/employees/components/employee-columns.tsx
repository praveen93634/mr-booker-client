"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { MapPin, MoreHorizontal, Power, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/formatters";
import type { Employee } from "@/types/employee";

export interface EmployeeRow extends Employee {
  activeJobs: number;
  completedJobs: number;
}

interface EmployeeColumnActions {
  onSelect: (employee: EmployeeRow) => void;
  onToggleActive: (id: number, nextActive: boolean) => void;
  onDelete: (employee: EmployeeRow) => void;
  canEdit: (id: number) => boolean;
  canDelete: boolean;
}

export function createEmployeeColumns({
  onSelect,
  onToggleActive,
  onDelete,
  canEdit,
  canDelete,
}: EmployeeColumnActions): ColumnDef<EmployeeRow>[] {
  return [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
          EMP-{String(row.original.id).padStart(3, "0")}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: "Technician",
      cell: ({ row }) => {
        const emp = row.original;
        return (
          <div className="flex min-w-[210px] items-center gap-2.5">
            <UserAvatar name={emp.name} size="md" />
            <div className="min-w-0">
              <div className="truncate font-medium text-foreground">
                {emp.name}
              </div>
              <div className="truncate text-xs text-muted-foreground tabular-nums">
                {emp.phone}
                {emp.email ? ` · ${emp.email}` : ""}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "serviceType",
      header: "Service Type",
      cell: ({ row }) => {
        const cat = SERVICE_CATEGORIES[row.original.serviceType];
        return (
          <div className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-foreground">
            <span className={`h-1.5 w-1.5 rounded-full ${cat.dotColor}`} />
            <span>{cat.label}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "isActive",
      header: "Presence",
      cell: ({ row }) => (
        <StatusBadge
          label={row.original.isActive ? "Active" : "Inactive"}
          tone={row.original.isActive ? "green" : "slate"}
        />
      ),
    },
    {
      accessorKey: "lastAddress",
      header: "Last Known Location",
      cell: ({ row }) => {
        const { lastAddress, lastLatitude } = row.original;
        if (!lastAddress && lastLatitude === null) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <div className="inline-flex max-w-[220px] items-center gap-1 truncate text-[13px] text-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">
              {lastAddress ?? "Location saved"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "lastLocationUpdatedAt",
      header: "Last Updated",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-xs text-muted-foreground tabular-nums">
          {formatRelativeTime(row.original.lastLocationUpdatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "activeJobs",
      header: "Active",
      cell: ({ row }) => (
        <span className="font-medium text-foreground tabular-nums">
          {row.original.activeJobs}
        </span>
      ),
    },
    {
      accessorKey: "completedJobs",
      header: "Completed",
      cell: ({ row }) => (
        <span className="text-muted-foreground tabular-nums">
          {row.original.completedJobs}
        </span>
      ),
    },
    {
      id: "actions",
      enableSorting: false,
      header: "",
      cell: ({ row }) => {
        const emp = row.original;
        const editable = canEdit(emp.id);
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
                  aria-label={`Actions for ${emp.name}`}
                >
                  <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onSelect(emp)}>
                  {editable ? "View & Update Location" : "View Profile"}
                </DropdownMenuItem>
                {editable ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onToggleActive(emp.id, !emp.isActive)}
                    >
                      <Power />
                      {emp.isActive ? "Mark Inactive" : "Mark Active"}
                    </DropdownMenuItem>
                  </>
                ) : null}
                {canDelete ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onDelete(emp)}
                      className="text-rose-600 focus:bg-rose-50 focus:text-rose-700"
                    >
                      <Trash2 />
                      Delete / Deactivate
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
