"use client";

import { RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  LogCategory,
  LogFilters,
  LogLevel,
} from "@/types/monitoring";

interface LogFilterBarProps {
  filters: LogFilters;
  onChange: (next: LogFilters) => void;
  onReset: () => void;
  resultCount: number;
}

export function LogFilterBar({
  filters,
  onChange,
  onReset,
  resultCount,
}: LogFilterBarProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
      (filters.level && filters.level !== "all") ||
      (filters.category && filters.category !== "all")
  );

  return (
    <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-[250px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.search ?? ""}
            onChange={(e) =>
              onChange({ ...filters, search: e.target.value || undefined })
            }
            placeholder="Search events, reference, technician..."
            className="pl-8 pr-7 text-[13px]"
          />
          {filters.search ? (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: undefined })}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <Select
          value={filters.level ?? "all"}
          onValueChange={(value) =>
            onChange({ ...filters, level: value as LogLevel | "all" })
          }
        >
          <SelectTrigger className="w-[132px]">
            <SelectValue placeholder="Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="info">Info</SelectItem>
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.category ?? "all"}
          onValueChange={(value) =>
            onChange({ ...filters, category: value as LogCategory | "all" })
          }
        >
          <SelectTrigger className="w-[152px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="appointment">Appointment</SelectItem>
            <SelectItem value="technician">Technician</SelectItem>
            <SelectItem value="location">Location</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters ? (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-3 w-3" />
            Reset
          </Button>
        ) : null}
      </div>

      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
        <strong className="font-medium text-foreground">{resultCount}</strong>{" "}
        {resultCount === 1 ? "event" : "events"}
      </span>
    </div>
  );
}
