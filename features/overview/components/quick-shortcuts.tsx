"use client";

import {
  ArrowUpRight,
  CalendarCheck2,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";

interface QuickShortcutsProps {
  todayCount: number;
  activeEmployees: number;
  confirmedCount: number;
  isAdmin?: boolean;
}

export function QuickShortcuts({
  todayCount,
  activeEmployees,
  confirmedCount,
  isAdmin = true,
}: QuickShortcutsProps) {
  const shortcuts = [
    {
      label: isAdmin ? "Appointments List" : "My Assigned Jobs",
      meta: `${todayCount} today · ${confirmedCount} upcoming`,
      href: "/appointments",
      icon: CalendarCheck2,
    },
    {
      label: isAdmin ? "Employees Roster" : "My Profile",
      meta: isAdmin
        ? `${activeEmployees} active for dispatch`
        : "Update availability and location",
      href: "/employees",
      icon: Users,
    },
    ...(isAdmin
      ? [
          {
            label: "Customers Directory",
            meta: "View clients and past bookings",
            href: "/customers",
            icon: UserRound,
          },
        ]
      : []),
  ];

  return (
    <section className="space-y-2.5">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Shortcuts
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center justify-between rounded-lg border border-border bg-white px-4 py-3 transition-colors hover:border-[#cbd5e1] hover:bg-[#fcfcfd]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-canvas text-foreground">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold text-foreground">
                    {item.label}
                  </div>
                  <div className="truncate text-xs text-muted-foreground tabular-nums">
                    {item.meta}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
