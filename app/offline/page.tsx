import { WifiOff } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-white text-muted-foreground">
        <WifiOff className="h-5 w-5" />
      </div>
      <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
        You are currently offline
      </h1>
      <p className="mt-2 max-w-sm text-[13px] text-muted-foreground">
        This page has not been saved for offline viewing yet. Reconnect to the
        internet or return to a previously visited screen.
      </p>
      <Button asChild size="sm" className="mt-6">
        <Link href="/">Return to Overview</Link>
      </Button>
    </div>
  );
}
