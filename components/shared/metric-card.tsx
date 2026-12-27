import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string | number;
  caption?: string;
  icon?: LucideIcon;
  accentColor?: string;
  isLoading?: boolean;
  className?: string;
}

export function MetricCard({
  label,
  value,
  caption,
  icon: Icon,
  accentColor = "text-muted-foreground",
  isLoading = false,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-lg border border-border bg-white p-4 transition-colors hover:border-[#cbd5e1]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {Icon ? (
          <Icon className={cn("h-4 w-4 shrink-0", accentColor)} />
        ) : null}
      </div>
      <div className="mt-2.5">
        {isLoading ? (
          <>
            <Skeleton className="h-7 w-20" />
            <Skeleton className="mt-2 h-3.5 w-28" />
          </>
        ) : (
          <>
            <div className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {value}
            </div>
            {caption ? (
              <p className="mt-1 text-xs text-muted-foreground">{caption}</p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
