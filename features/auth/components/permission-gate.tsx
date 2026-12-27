"use client";

import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Permission, UserRole } from "@/types/auth";
import { useAuth } from "../hooks/use-auth";

interface PermissionGateProps {
  permission?: Permission;
  anyOf?: Permission[];
  role?: UserRole;
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({
  permission,
  anyOf,
  role,
  fallback = null,
  children,
}: PermissionGateProps) {
  const { hasPermission, hasAnyPermission, hasRole } = useAuth();

  if (role && !hasRole(role)) return <>{fallback}</>;
  if (permission && !hasPermission(permission)) return <>{fallback}</>;
  if (anyOf && !hasAnyPermission(anyOf)) return <>{fallback}</>;

  return <>{children}</>;
}

interface ForbiddenStateProps {
  title?: string;
  description?: string;
}

export function ForbiddenState({
  title = "Access restricted",
  description = "Your role does not have permission to view this section. Contact an administrator if you need access.",
}: ForbiddenStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-white px-6 py-16 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600">
        <ShieldAlert className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-1.5 max-w-md text-xs text-muted-foreground">
        {description}
      </p>
      <Button variant="outline" size="sm" asChild className="mt-5">
        <Link href="/">Return to Overview</Link>
      </Button>
    </div>
  );
}
