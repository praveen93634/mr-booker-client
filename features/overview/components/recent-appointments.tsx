"use client";

import { ArrowRight } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  APPOINTMENT_STATUS_CONFIG,
  SERVICE_CATEGORIES,
} from "@/lib/constants";
import { formatCompactDate, formatTimeRange } from "@/lib/formatters";
import type { Appointment } from "@/types/appointment";

interface RecentAppointmentsProps {
  appointments: Appointment[];
  isLoading?: boolean;
}

export function RecentAppointments({
  appointments,
  isLoading = false,
}: RecentAppointmentsProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border px-5 py-4">
        <div className="space-y-1">
          <CardTitle>Recent Appointments</CardTitle>
          <CardDescription>
            Latest scheduled and active bookings
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/appointments">
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-[#f9fafb]">
              <TableHead>Booking</TableHead>
              <TableHead>Problem</TableHead>
              <TableHead>Schedule</TableHead>
              <TableHead>Technician</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={`recent-skel-${idx}`}>
                  {Array.from({ length: 5 }).map((__, colIdx) => (
                    <TableCell key={`recent-skel-${idx}-${colIdx}`}>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : appointments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-10 text-center text-xs text-muted-foreground"
                >
                  No appointments found yet. Book your first service visit from
                  the Appointments page.
                </TableCell>
              </TableRow>
            ) : (
              appointments.map((apt) => {
                const status = APPOINTMENT_STATUS_CONFIG[apt.status];
                const cat = SERVICE_CATEGORIES[apt.serviceType];
                return (
                  <TableRow key={apt.id}>
                    <TableCell>
                      <div className="font-mono text-xs font-medium text-foreground tabular-nums">
                        {apt.bookingCode}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {apt.customerName}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-[260px] truncate font-medium text-foreground">
                        {apt.problem}
                      </div>
                      <div className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${cat.dotColor}`}
                        />
                        {cat.shortLabel}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="text-[13px] tabular-nums">
                        {formatCompactDate(apt.slotStart)}
                      </div>
                      <div className="text-[11px] text-muted-foreground tabular-nums">
                        {formatTimeRange(apt.slotStart, apt.slotEnd)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <UserAvatar name={apt.employee.name} size="sm" />
                        <span className="text-[13px]">{apt.employee.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={status.label} tone={status.tone} />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
