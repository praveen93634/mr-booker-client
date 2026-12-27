import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DetailSectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function DetailSection({
  title,
  children,
  className,
}: DetailSectionProps) {
  return (
    <section className={cn("space-y-3", className)}>
      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h4>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

interface DetailFieldProps {
  label: string;
  value: ReactNode;
  fullWidth?: boolean;
}

export function DetailField({
  label,
  value,
  fullWidth = false,
}: DetailFieldProps) {
  return (
    <div className={cn("space-y-0.5", fullWidth && "sm:col-span-2")}>
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="text-[13px] font-medium text-foreground">{value}</div>
    </div>
  );
}
