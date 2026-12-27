"use client";

import { LayoutGrid, List, RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SERVICE_CATEGORY_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { EmployeeFilters, ServiceType } from "@/types/employee";

export type EmployeeViewMode = "table" | "cards";

interface EmployeeFilterBarProps {
  filters: EmployeeFilters;
  viewMode: EmployeeViewMode;
  onViewModeChange: (mode: EmployeeViewMode) => void;
  onChange: (next: EmployeeFilters) => void;
  onReset: () => void;
  resultCount: number;
}

export function EmployeeFilterBar({
  filters,
  viewMode,
  onViewModeChange,
  onChange,
  onReset,
  resultCount,
}: EmployeeFilterBarProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
      (filters.serviceType && filters.serviceType !== "all") ||
      (filters.activeOnly && filters.activeOnly !== "all")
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
            placeholder="Search name, phone, address..."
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
          value={filters.serviceType ?? "all"}
          onValueChange={(value) =>
            onChange({ ...filters, serviceType: value as ServiceType | "all" })
          }
        >
          <SelectTrigger className="w-[165px]">
            <SelectValue placeholder="Service Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Service Types</SelectItem>
            {SERVICE_CATEGORY_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.activeOnly ?? "all"}
          onValueChange={(value) =>
            onChange({
              ...filters,
              activeOnly: value as "all" | "active" | "inactive",
            })
          }
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Presence" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Staff</SelectItem>
            <SelectItem value="active">Active Only</SelectItem>
            <SelectItem value="inactive">Inactive Only</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters ? (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-3 w-3" />
            Reset
          </Button>
        ) : null}
      </div>

      <div className="flex items-center gap-3 self-end lg:self-auto">
        <span className="text-xs text-muted-foreground tabular-nums">
          <strong className="font-medium text-foreground">{resultCount}</strong>{" "}
          {resultCount === 1 ? "employee" : "employees"}
        </span>

        <div className="inline-flex items-center rounded-md border border-border bg-muted/70 p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange("table")}
            className={cn(
              "inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs font-medium transition-colors cursor-pointer",
              viewMode === "table"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-label="Table view"
          >
            <List className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">List</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("cards")}
            className={cn(
              "inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs font-medium transition-colors cursor-pointer",
              viewMode === "cards"
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-label="Card grid view"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Cards</span>
          </button>
        </div>
      </div>
    </div>
  );
}
