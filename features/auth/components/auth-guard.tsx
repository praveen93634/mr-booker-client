"use client";

import { Loader2, Wrench } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "../hooks/use-auth";

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const isLocked = isLoading || !isAuthenticated;

  return (
    <>
      {isLocked ? (
        <div className="fixed inset-0 z-50 flex h-screen w-full flex-col items-center justify-center gap-3 bg-canvas">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Wrench className="h-4.5 w-4.5" />
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>
              {isLoading ? "Loading workspace…" : "Redirecting to sign in…"}
            </span>
          </div>
        </div>
      ) : null}

      {/* Keep child route segments in the render tree so Next.js instant-navigation validation runs cleanly. */}
      <div
        className={isLocked ? "hidden" : "contents"}
        aria-hidden={isLocked || undefined}
      >
        {children}
      </div>
    </>
  );
}
