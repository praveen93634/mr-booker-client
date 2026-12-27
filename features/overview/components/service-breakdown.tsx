"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import type { ServiceBreakdownItem } from "@/types/dashboard";

interface ServiceBreakdownProps {
  items: ServiceBreakdownItem[];
  isLoading?: boolean;
}

export function ServiceBreakdown({
  items,
  isLoading = false,
}: ServiceBreakdownProps) {
  const maxTotal = Math.max(1, ...items.map((item) => item.total));

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <CardTitle>Demand by Service Type</CardTitle>
        <CardDescription>
          Active and completed bookings by service category
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading
          ? Array.from({ length: 5 }).map((_, idx) => (
              <div key={`breakdown-skel-${idx}`} className="space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-2 w-full" />
              </div>
            ))
          : items.map((item) => {
              const cat = SERVICE_CATEGORIES[item.serviceType];
              const pct = Math.round((item.total / maxTotal) * 100);

              return (
                <div key={item.serviceType} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-medium text-foreground">
                      <span
                        className={`h-2 w-2 rounded-full ${cat.dotColor}`}
                      />
                      <span>{item.label}</span>
                    </div>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="text-muted-foreground">
                        {item.completed} done · {item.inProgress} active
                      </span>
                      <span className="w-12 text-right font-medium text-foreground">
                        {item.total} {item.total === 1 ? "job" : "jobs"}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${cat.dotColor}`}
                      style={{
                        width: `${Math.max(pct, item.total > 0 ? 8 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
      </CardContent>
    </Card>
  );
}
