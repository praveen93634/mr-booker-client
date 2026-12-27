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
import { SERVICE_CATEGORY_OPTIONS } from "@/lib/constants";
import type { CustomerFilters } from "@/types/customer";
import type { ServiceType } from "@/types/employee";

interface CustomerFilterBarProps {
  filters: CustomerFilters;
  onChange: (next: CustomerFilters) => void;
  onReset: () => void;
  resultCount: number;
}

export function CustomerFilterBar({
  filters,
  onChange,
  onReset,
  resultCount,
}: CustomerFilterBarProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
      (filters.serviceType && filters.serviceType !== "all") ||
      (filters.bookingState && filters.bookingState !== "all")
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
            placeholder="Search name, phone, email, address..."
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
            onChange({
              ...filters,
              serviceType: value as ServiceType | "all",
            })
          }
        >
          <SelectTrigger className="w-[165px]">
            <SelectValue placeholder="Preferred Service" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Services</SelectItem>
            {SERVICE_CATEGORY_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.bookingState ?? "all"}
          onValueChange={(value) =>
            onChange({
              ...filters,
              bookingState: value as "all" | "with_active" | "repeat",
            })
          }
        >
          <SelectTrigger className="w-[155px]">
            <SelectValue placeholder="Segment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Customers</SelectItem>
            <SelectItem value="with_active">Active Bookings</SelectItem>
            <SelectItem value="repeat">Repeat Customers</SelectItem>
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
        {resultCount === 1 ? "customer" : "customers"}
      </span>
    </div>
  );
}
