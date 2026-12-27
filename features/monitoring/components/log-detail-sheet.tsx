"use client";

import { Clock } from "lucide-react";
import {
  DetailField,
  DetailSection,
} from "@/components/shared/detail-section";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { LOG_CATEGORY_LABELS, LOG_LEVEL_CONFIG } from "@/lib/constants";
import { formatDateTime } from "@/lib/formatters";
import type { ActivityLogEntry } from "@/types/monitoring";

interface LogDetailSheetProps {
  log: ActivityLogEntry | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LogDetailSheet({
  log,
  open,
  onOpenChange,
}: LogDetailSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col p-0">
        {log ? (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2 pr-6">
                <span className="font-mono text-xs text-muted-foreground">
                  {log.reference}
                </span>
                <StatusBadge
                  label={LOG_LEVEL_CONFIG[log.level].label}
                  tone={LOG_LEVEL_CONFIG[log.level].tone}
                />
              </div>
              <SheetTitle className="mt-1">{log.event}</SheetTitle>
              <SheetDescription>
                {LOG_CATEGORY_LABELS[log.category]}
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="rounded-md border border-border bg-canvas px-4 py-3 text-[13px] text-foreground">
                {log.description}
              </div>

              <DetailSection title="Event Summary">
                <DetailField
                  label="Recorded At"
                  fullWidth
                  value={
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      {formatDateTime(log.timestamp)}
                    </span>
                  }
                />
                <DetailField label="Technician" value={log.actor} />
                <DetailField
                  label="Reference"
                  value={
                    <span className="font-mono text-xs">{log.reference}</span>
                  }
                />
              </DetailSection>

              <Separator />

              <DetailSection title="Additional Details">
                {log.metadata.map((item) => (
                  <DetailField
                    key={item.label}
                    label={item.label}
                    value={item.value}
                  />
                ))}
              </DetailSection>
            </div>

            <SheetFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
