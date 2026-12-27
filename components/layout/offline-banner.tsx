"use client";

import { WifiOff } from "lucide-react";
import { useServiceWorker } from "@/components/providers/service-worker-provider";

export function OfflineBanner() {
  const { isOnline } = useServiceWorker();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="flex shrink-0 items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-medium text-amber-800"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        You&apos;re offline. Showing saved data — changes will resume once you
        reconnect.
      </span>
    </div>
  );
}
