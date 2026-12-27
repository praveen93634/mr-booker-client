"use client";

import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import type { Employee } from "@/types/employee";

interface TeamAvailabilityProps {
  employees: Employee[];
  isLoading?: boolean;
}

export function TeamAvailability({
  employees,
  isLoading = false,
}: TeamAvailabilityProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="space-y-1">
          <CardTitle>Team Roster</CardTitle>
          <CardDescription>Live presence snapshot</CardDescription>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/employees">
            Directory
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="divide-y divide-border/70">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={`team-skel-${idx}`}
              className="flex items-center justify-between py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))
        ) : employees.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            No technicians registered yet.
          </p>
        ) : (
          employees.map((emp) => {
            const trade = SERVICE_CATEGORIES[emp.serviceType];
            return (
              <div
                key={emp.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <UserAvatar name={emp.name} size="md" />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-foreground">
                      {emp.name}
                    </div>
                    <div className="flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
                      <span>{trade.shortLabel}</span>
                      {emp.lastAddress ? (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-0.5 truncate">
                            <MapPin className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">{emp.lastAddress}</span>
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>
                <StatusBadge
                  label={emp.isActive ? "Active" : "Inactive"}
                  tone={emp.isActive ? "green" : "slate"}
                />
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
