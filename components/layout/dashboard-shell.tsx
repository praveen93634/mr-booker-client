"use client";

import type { ReactNode } from "react";
import { useUIStore } from "@/components/providers/ui-store-provider";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AppSidebar } from "./app-sidebar";
import { AppTopbar } from "./app-topbar";
import { OfflineBanner } from "./offline-banner";

interface DashboardShellProps {
  children: ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const { sidebarCollapsed, mobileMenuOpen, toggleSidebar, setMobileMenuOpen } =
    useUIStore();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-canvas">
      {/* Desktop Sidebar */}
      <div className="hidden h-full shrink-0 lg:block">
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebar}
        />
      </div>

      {/* Mobile Navigation Drawer */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-[236px] max-w-[236px] p-0">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <AppSidebar onNavigate={() => setMobileMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <OfflineBanner />
        <AppTopbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto px-4 py-5 lg:px-7 lg:py-6">
          <div className="mx-auto w-full max-w-[1360px] space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
