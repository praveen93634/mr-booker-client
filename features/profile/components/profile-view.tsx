"use client";

import {
  LogOut,
  Mail,
  MapPin,
  Phone,
  Shield,
  Trash2,
  Wifi,
  WifiOff,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import {
  DetailField,
  DetailSection,
} from "@/components/shared/detail-section";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { useServiceWorker } from "@/components/providers/service-worker-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/formatters";

export function ProfileView() {
  const { user, isAdmin, logout } = useAuth();
  const { isOnline, clearCachedData } = useServiceWorker();
  const employeesQuery = useEmployees();

  const linkedEmployee = useMemo(() => {
    if (!user?.employeeId || !employeesQuery.data) return null;
    return (
      employeesQuery.data.find((emp) => emp.id === user.employeeId) ?? null
    );
  }, [employeesQuery.data, user]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your account details, preferences, and sign-in sessions."
      />

      {/* Profile Header Card */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <UserAvatar name={user.name} size="lg" className="h-14 w-14 text-sm" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  {user.name}
                </h2>
                <StatusBadge
                  label={isAdmin ? "Admin" : "Employee"}
                  tone={isAdmin ? "blue" : "green"}
                />
              </div>
              <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                <span>{user.email}</span>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void logout(false)}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Account Details */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle>Account Details</CardTitle>
            <CardDescription>
              Your profile information and workspace role
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <DetailSection title="Identity">
              <DetailField label="Full Name" value={user.name} />
              <DetailField
                label="Role"
                value={
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                    {user.role}
                  </span>
                }
              />
              <DetailField
                label="Email Address"
                fullWidth
                value={user.email}
              />
            </DetailSection>

            {linkedEmployee ? (
              <>
                <Separator />
                <DetailSection title="Technician Profile">
                  <DetailField
                    label="Service Category"
                    value={
                      <span className="inline-flex items-center gap-1.5">
                        <Wrench className="h-3.5 w-3.5 text-muted-foreground" />
                        {SERVICE_CATEGORIES[linkedEmployee.serviceType].label}
                      </span>
                    }
                  />
                  <DetailField
                    label="Availability"
                    value={
                      <StatusBadge
                        label={linkedEmployee.isActive ? "Active" : "Inactive"}
                        tone={linkedEmployee.isActive ? "green" : "slate"}
                      />
                    }
                  />
                  <DetailField
                    label="Phone"
                    value={
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                        {linkedEmployee.phone}
                      </span>
                    }
                  />
                  <DetailField
                    label="Location Updated"
                    value={formatRelativeTime(
                      linkedEmployee.lastLocationUpdatedAt
                    )}
                  />
                  <DetailField
                    label="Current Location"
                    fullWidth
                    value={
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        {linkedEmployee.lastAddress ?? "Not set yet"}
                      </span>
                    }
                  />
                </DetailSection>
                <div className="pt-1">
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/employees">Update Availability &amp; Location</Link>
                  </Button>
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>

        {/* Connection, Offline & Security */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle>Offline &amp; Saved Data</CardTitle>
              <CardDescription>
                View connection status and manage locally saved data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-md border border-border bg-canvas px-4 py-3">
                <div className="flex items-center gap-2.5">
                  {isOnline ? (
                    <Wifi className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-amber-600" />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      {isOnline ? "Online" : "Offline"}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {isOnline
                        ? "Connected and syncing normally"
                        : "Viewing saved data until connection returns"}
                    </div>
                  </div>
                </div>
                <StatusBadge
                  label={isOnline ? "Connected" : "Saved Mode"}
                  tone={isOnline ? "green" : "amber"}
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="space-y-0.5">
                  <div className="text-xs font-medium text-foreground">
                    Clear saved data
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Removes locally saved pages and records from this browser.
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void clearCachedData()}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle>Active Sessions</CardTitle>
              <CardDescription>
                Sign out from this browser or all other devices
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void logout(false)}
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out this device
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void logout(true)}
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out all devices
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
