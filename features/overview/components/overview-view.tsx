"use client";

import {
  CalendarCheck2,
  CheckCircle2,
  Plus,
  RefreshCw,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { MetricCard } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useDashboardSummary } from "../hooks/use-dashboard";
import { QuickShortcuts } from "./quick-shortcuts";
import { RecentAppointments } from "./recent-appointments";
import { ServiceBreakdown } from "./service-breakdown";
import { TeamAvailability } from "./team-availability";

export function OverviewView() {
  const { user, isAdmin } = useAuth();
  const {
    data,
    healthError,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useDashboardSummary();

  const metrics = data?.metrics;

  return (
    <div className="space-y-6">
      <PageHeader
        title={isAdmin ? "Operations Overview" : `Welcome, ${user?.name ?? "Technician"}`}
        description={
          isAdmin
            ? "Today's schedule, team availability, and recent bookings."
            : "Your assigned appointments and live dispatch status."
        }
        badge={
          healthError ? (
            <StatusBadge label="Unable to reach service" tone="rose" />
          ) : undefined
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                className={
                  isFetching ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"
                }
              />
              Refresh
            </Button>
            <Button size="sm" asChild>
              <Link href="/appointments">
                <Plus className="h-3.5 w-3.5" />
                Manage Bookings
              </Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error?.message ??
            "Could not load dashboard data. Please try refreshing."}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Today's Appointments"
          value={metrics?.todayAppointments ?? 0}
          caption={`${metrics?.totalAppointments ?? 0} total bookings recorded`}
          icon={CalendarCheck2}
          accentColor="text-blue-600"
          isLoading={isLoading}
        />
        <MetricCard
          label="Active Technicians"
          value={`${metrics?.activeEmployees ?? 0}/${metrics?.totalEmployees ?? 0}`}
          caption={`${metrics?.inactiveEmployees ?? 0} inactive`}
          icon={Users}
          accentColor="text-emerald-600"
          isLoading={isLoading}
        />
        <MetricCard
          label="In Progress"
          value={metrics?.inProgressCount ?? 0}
          caption={`${metrics?.confirmedCount ?? 0} upcoming / confirmed`}
          icon={Wrench}
          accentColor="text-amber-600"
          isLoading={isLoading}
        />
        <MetricCard
          label="Completion Rate"
          value={`${metrics?.completionRate ?? 0}%`}
          caption={`${metrics?.completedCount ?? 0} completed · ${metrics?.cancelledCount ?? 0} cancelled`}
          icon={CheckCircle2}
          accentColor="text-foreground"
          isLoading={isLoading}
        />
      </div>

      <QuickShortcuts
        todayCount={metrics?.todayAppointments ?? 0}
        activeEmployees={metrics?.activeEmployees ?? 0}
        confirmedCount={metrics?.confirmedCount ?? 0}
        isAdmin={isAdmin}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ServiceBreakdown
            items={data?.serviceBreakdown ?? []}
            isLoading={isLoading}
          />
        </div>
        <div>
          <TeamAvailability
            employees={data?.roster ?? []}
            isLoading={isLoading}
          />
        </div>
      </div>

      <RecentAppointments
        appointments={data?.recentAppointments ?? []}
        isLoading={isLoading}
      />
    </div>
  );
}
