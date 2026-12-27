"use client";

import { Clock, Inbox, MapPin, Phone } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/formatters";
import type { EmployeeRow } from "./employee-columns";

interface EmployeeCardGridProps {
  employees: EmployeeRow[];
  isLoading?: boolean;
  onSelect: (employee: EmployeeRow) => void;
}

export function EmployeeCardGrid({
  employees,
  isLoading = false,
  onSelect,
}: EmployeeCardGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={`emp-card-skeleton-${idx}`}
            className="space-y-4 rounded-lg border border-border bg-white p-4"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-white">
        <EmptyState
          icon={Inbox}
          title="No employees found"
          description="Try adjusting your service type, presence, or search filters."
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {employees.map((emp) => {
        const category = SERVICE_CATEGORIES[emp.serviceType];

        return (
          <button
            key={emp.id}
            type="button"
            onClick={() => onSelect(emp)}
            className="group flex flex-col justify-between rounded-lg border border-border bg-white p-4 text-left transition-colors hover:border-[#cbd5e1] hover:bg-[#fcfcfd] cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar name={emp.name} size="lg" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-blue-700">
                    {emp.name}
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${category.dotColor}`}
                    />
                    <span>{category.label}</span>
                  </div>
                </div>
              </div>
              <StatusBadge
                label={emp.isActive ? "Active" : "Inactive"}
                tone={emp.isActive ? "green" : "slate"}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-md border border-border/70 bg-canvas px-3 py-2 text-center">
              <div>
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  Active Jobs
                </div>
                <div className="text-sm font-semibold text-foreground tabular-nums">
                  {emp.activeJobs}
                </div>
              </div>
              <div className="border-l border-border/70">
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  Completed
                </div>
                <div className="text-sm font-semibold text-foreground tabular-nums">
                  {emp.completedJobs}
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-1 text-[11px] text-muted-foreground">
              <div className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="h-3 w-3 shrink-0" />
                <span>{emp.phone}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">
                    {emp.lastAddress ?? "No address recorded"}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
                  <Clock className="h-3 w-3" />
                  {formatRelativeTime(emp.lastLocationUpdatedAt)}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
