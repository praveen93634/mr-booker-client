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
import {
  APPOINTMENT_STATUS_OPTIONS,
  SERVICE_CATEGORY_OPTIONS,
} from "@/lib/constants";
import type {
  AppointmentFilters,
  AppointmentStatus,
} from "@/types/appointment";
import type { Employee, ServiceType } from "@/types/employee";

interface AppointmentFilterBarProps {
  filters: AppointmentFilters;
  employees: Employee[];
  onChange: (next: AppointmentFilters) => void;
  onReset: () => void;
  resultCount: number;
}

export function AppointmentFilterBar({
  filters,
  employees,
  onChange,
  onReset,
  resultCount,
}: AppointmentFilterBarProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
      (filters.status && filters.status !== "all") ||
      (filters.serviceType && filters.serviceType !== "all") ||
      (filters.employeeId !== undefined && filters.employeeId !== "all")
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
            placeholder="Search booking code, customer, problem..."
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
          value={filters.status ?? "all"}
          onValueChange={(value) =>
            onChange({
              ...filters,
              status: value as AppointmentStatus | "all",
            })
          }
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {APPOINTMENT_STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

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
            <SelectValue placeholder="Service Type" />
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
          value={
            filters.employeeId === undefined || filters.employeeId === "all"
              ? "all"
              : String(filters.employeeId)
          }
          onValueChange={(value) =>
            onChange({
              ...filters,
              employeeId: value === "all" ? "all" : Number(value),
            })
          }
        >
          <SelectTrigger className="w-[165px]">
            <SelectValue placeholder="Technician" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Technicians</SelectItem>
            {employees.map((emp) => (
              <SelectItem key={emp.id} value={String(emp.id)}>
                {emp.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters ? (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-3 w-3" />
            Reset
          </Button>
        ) : null}
      </div>

      <div className="shrink-0 text-xs text-muted-foreground tabular-nums">
        <span className="font-medium text-foreground">{resultCount}</span>{" "}
        {resultCount === 1 ? "appointment" : "appointments"}
      </div>
    </div>
  );
}
