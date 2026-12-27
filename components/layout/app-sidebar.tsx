"use client";

import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  UserCircle2,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserAvatar } from "@/components/shared/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS } from "./nav-config";

interface AppSidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}

export function AppSidebar({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
}: AppSidebarProps) {
  const pathname = usePathname();
  const { user, isAdmin, hasPermission, logout } = useAuth();

  const visibleSections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      if (item.adminOnly && !isAdmin) return false;
      if (item.requiredPermission && !hasPermission(item.requiredPermission)) {
        return false;
      }
      return true;
    }),
  })).filter((section) => section.items.length > 0);

  return (
    <TooltipProvider delayDuration={150}>
      <aside
        className={cn(
          "flex h-full flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200",
          collapsed ? "w-[64px]" : "w-[236px]"
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-[52px] shrink-0 items-center border-b border-sidebar-border px-3.5",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Wrench className="h-3.5 w-3.5" />
            </div>
            {!collapsed ? (
              <div className="flex flex-col leading-none">
                <span className="truncate text-[13px] font-semibold tracking-tight text-foreground">
                  Mr. Booker
                </span>
                <span className="mt-0.5 truncate text-[10px] font-medium text-muted-foreground">
                  Services Desk
                </span>
              </div>
            ) : null}
          </Link>

          {onToggleCollapse && !collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground cursor-pointer"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
          {visibleSections.map((section) => (
            <div key={section.title} className="space-y-1">
              {!collapsed ? (
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/85">
                  {section.title}
                </div>
              ) : null}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const label =
                    !isAdmin && item.employeeLabel
                      ? item.employeeLabel
                      : item.label;
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  const linkContent = (
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                        collapsed && "justify-center px-0",
                        isActive
                          ? "bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-border/80"
                          : "text-sidebar-foreground hover:bg-sidebar-accent/80 hover:text-foreground"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground group-hover:text-foreground"
                        )}
                      />
                      {!collapsed ? (
                        <span className="flex-1 truncate">{label}</span>
                      ) : null}
                    </Link>
                  );

                  return (
                    <li key={item.href}>
                      {collapsed ? (
                        <Tooltip>
                          <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                          <TooltipContent side="right">{label}</TooltipContent>
                        </Tooltip>
                      ) : (
                        linkContent
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Expand Button when Collapsed */}
        {onToggleCollapse && collapsed ? (
          <div className="flex justify-center border-t border-sidebar-border py-2.5">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground cursor-pointer"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {/* Authenticated User Footer */}
        {user ? (
          <div className="border-t border-sidebar-border p-2.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md p-1.5 text-left transition-colors hover:bg-sidebar-accent/80 cursor-pointer",
                    collapsed && "justify-center"
                  )}
                >
                  <UserAvatar name={user.name} size="md" />
                  {!collapsed ? (
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="truncate text-xs font-semibold text-foreground">
                        {user.name}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {user.email}
                      </div>
                    </div>
                  ) : null}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top" className="w-56">
                <DropdownMenuLabel className="normal-case tracking-normal">
                  <div className="text-xs font-semibold text-foreground">
                    {user.name}
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-normal text-muted-foreground capitalize">
                    <Shield className="h-3 w-3" />
                    {user.role}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" onClick={onNavigate}>
                    <UserCircle2 />
                    Profile &amp; Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void logout(false)}>
                  <LogOut />
                  Sign out
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => void logout(true)}
                  className="text-rose-600 focus:bg-rose-50 focus:text-rose-700"
                >
                  <LogOut />
                  Sign out all devices
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
      </aside>
    </TooltipProvider>
  );
}
