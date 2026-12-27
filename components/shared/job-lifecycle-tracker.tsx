"use client";

import {
  CalendarCheck,
  Check,
  MapPinCheck,
  UserCheck,
  Wrench,
  XCircle,
} from "lucide-react";
import { formatCompactDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { AppointmentStatus } from "@/types/appointment";

interface JobLifecycleTrackerProps {
  status: AppointmentStatus;
  technicianName?: string | null;
  createdAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  compact?: boolean;
  className?: string;
}

interface StageDef {
  id: string;
  label: string;
  caption: string;
  icon: typeof CalendarCheck;
}

const STAGES: StageDef[] = [
  { id: "booked", label: "Booked", caption: "Request logged", icon: CalendarCheck },
  { id: "assigned", label: "Assigned", caption: "Staff allocated", icon: UserCheck },
  { id: "arrived", label: "Arrived", caption: "On site", icon: MapPinCheck },
  { id: "in_progress", label: "In Progress", caption: "Work underway", icon: Wrench },
  { id: "completed", label: "Completed", caption: "Job finished", icon: Check },
];

/**
 * Maps appointment status onto the 5-stage visual lifecycle index:
 * 0: Booked, 1: Assigned, 2: Arrived, 3: In Progress, 4: Completed.
 */
function getStageIndex(
  status: AppointmentStatus,
  hasTechnician: boolean
): number {
  switch (status) {
    case "pending":
      return hasTechnician ? 1 : 0;
    case "confirmed":
      return hasTechnician ? 1 : 0;
    case "in_progress":
      return 3;
    case "completed":
      return 4;
    case "cancelled":
      return hasTechnician ? 1 : 0;
  }
}

export function JobLifecycleTracker({
  status,
  technicianName,
  createdAt,
  startedAt,
  completedAt,
  compact = false,
  className,
}: JobLifecycleTrackerProps) {
  const isCancelled = status === "cancelled";
  const currentIndex = getStageIndex(status, Boolean(technicianName));

  const stageTimestamps: Array<string | null> = [
    createdAt ? formatCompactDate(createdAt) : null,
    technicianName ?? null,
    status === "in_progress" || status === "completed" ? "Confirmed" : null,
    startedAt ? formatCompactDate(startedAt) : null,
    completedAt ? formatCompactDate(completedAt) : null,
  ];

  return (
    <div className={cn("space-y-3", className)}>
      <div className="overflow-x-auto pb-1">
        <ol className="flex min-w-[440px] items-start justify-between">
          {STAGES.map((stage, index) => {
            const Icon = stage.icon;
            const isCompleted =
              !isCancelled &&
              (index < currentIndex ||
                (status === "completed" && index === 4));
            const isActive =
              !isCancelled && status !== "completed" && index === currentIndex;
            const isLast = index === STAGES.length - 1;
            const connectorFilled = !isCancelled && index < currentIndex;

            return (
              <li
                key={stage.id}
                className="relative flex flex-1 flex-col items-center text-center"
              >
                {/* Connecting track */}
                {!isLast ? (
                  <div
                    aria-hidden="true"
                    className={cn(
                      "absolute left-1/2 top-3.5 h-[2px] w-full -translate-y-1/2",
                      connectorFilled ? "bg-emerald-500" : "bg-border"
                    )}
                  />
                ) : null}

                {/* Step node */}
                <div
                  className={cn(
                    "relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 transition-colors",
                    isCompleted &&
                      "border-emerald-500 bg-emerald-500 text-white",
                    isActive &&
                      "border-blue-600 bg-blue-50 text-blue-600 ring-4 ring-blue-100/70",
                    !isCompleted &&
                      !isActive &&
                      "border-border bg-white text-muted-foreground/70"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                </div>

                {/* Label & metadata */}
                <div className={cn("mt-2 px-1", compact ? "space-y-0" : "space-y-0.5")}>
                  <div
                    className={cn(
                      "text-[11px] font-semibold leading-tight",
                      isCompleted && "text-emerald-700",
                      isActive && "text-blue-700",
                      !isCompleted && !isActive && "text-muted-foreground"
                    )}
                  >
                    {stage.label}
                  </div>
                  {!compact ? (
                    <div className="truncate max-w-[92px] text-[10px] text-muted-foreground">
                      {stageTimestamps[index] ?? stage.caption}
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {isCancelled ? (
        <div className="flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          <XCircle className="h-3.5 w-3.5 shrink-0" />
          <span>This booking was cancelled before completion.</span>
        </div>
      ) : null}
    </div>
  );
}
