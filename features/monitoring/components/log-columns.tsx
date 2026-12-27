"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { LOG_CATEGORY_LABELS, LOG_LEVEL_CONFIG } from "@/lib/constants";
import { formatDateTime } from "@/lib/formatters";
import type { ActivityLogEntry } from "@/types/monitoring";

export const LOG_COLUMNS: ColumnDef<ActivityLogEntry>[] = [
  {
    accessorKey: "timestamp",
    header: "Timestamp",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-xs text-muted-foreground tabular-nums">
        {formatDateTime(row.original.timestamp)}
      </span>
    ),
  },
  {
    accessorKey: "level",
    header: "Level",
    cell: ({ row }) => {
      const cfg = LOG_LEVEL_CONFIG[row.original.level];
      return <StatusBadge label={cfg.label} tone={cfg.tone} />;
    },
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => (
      <span className="rounded-md border border-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-foreground whitespace-nowrap">
        {LOG_CATEGORY_LABELS[row.original.category]}
      </span>
    ),
  },
  {
    accessorKey: "event",
    header: "Event",
    cell: ({ row }) => (
      <div className="min-w-[240px] max-w-[380px]">
        <div className="font-medium text-foreground">{row.original.event}</div>
        <div className="truncate text-xs text-muted-foreground">
          {row.original.description}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "actor",
    header: "Technician",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-[13px] text-foreground">
        {row.original.actor}
      </span>
    ),
  },
  {
    accessorKey: "reference",
    header: "Reference",
    cell: ({ row }) => (
      <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
        {row.original.reference}
      </span>
    ),
  },
];
