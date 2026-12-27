"use client";

import { ChevronRight, LogOut, Menu, UserCircle2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ROUTE_LABELS } from "./nav-config";

interface AppTopbarProps {
  onOpenMobileMenu: () => void;
}

export function AppTopbar({ onOpenMobileMenu }: AppTopbarProps) {
  const pathname = usePathname();
  const { user, isAdmin, logout } = useAuth();

  const currentLabel =
    !isAdmin && pathname === "/appointments"
      ? "My Jobs"
      : !isAdmin && pathname === "/employees"
        ? "My Profile"
        : (ROUTE_LABELS[pathname] ?? "Workspace");

  return (
    <header className="sticky top-0 z-30 flex h-[52px] shrink-0 items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/85 lg:px-6">
      <div className="flex items-center gap-2.5">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenMobileMenu}
          className="lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px]"
        >
          <Link
            href="/"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Desk
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
          <span className="font-medium text-foreground">{currentLabel}</span>
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        {user ? (
          <>
            <StatusBadge
              label={isAdmin ? "Admin" : "Employee"}
              tone={isAdmin ? "blue" : "green"}
            />
            <Button variant="ghost" size="sm" asChild>
              <Link href="/profile" aria-label="View profile">
                <UserCircle2 className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </Link>
            </Button>
          </>
        ) : null}

        <Button
          variant="outline"
          size="sm"
          onClick={() => void logout(false)}
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </Button>
      </div>
    </header>
  );
}
