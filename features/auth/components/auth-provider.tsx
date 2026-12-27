"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { setUnauthorizedListener } from "@/lib/api-client";
import { clearServiceWorkerApiCache } from "@/lib/cache-utils";
import { PERMISSIONS, QUERY_KEYS } from "@/lib/constants";
import type { Appointment } from "@/types/appointment";
import type { AuthUser, LoginRequest, Permission, UserRole } from "@/types/auth";
import { fetchMeApi, loginApi, logoutApi } from "../services/auth-service";

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  login: (credentials: LoginRequest) => Promise<AuthUser>;
  logout: (allDevices?: boolean) => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  hasRole: (role: UserRole) => boolean;
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  canAccessEmployee: (employeeId: number) => boolean;
  canEditEmployee: (employeeId: number) => boolean;
  canUpdateAppointmentStatus: (appointment: Appointment) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Single source of truth for authentication state backed directly by TanStack Query.
 * All server data lives in QueryClient (never duplicated in parallel useState hooks).
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();

  const meQuery = useQuery<AuthUser | null>({
    queryKey: QUERY_KEYS.auth.me,
    queryFn: async () => {
      try {
        return await fetchMeApi();
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 0,
    refetchOnWindowFocus: false,
  });

  const user = meQuery.data ?? null;
  const isLoading = meQuery.isPending;

  const clearSession = useCallback(() => {
    queryClient.clear();
    queryClient.setQueryData(QUERY_KEYS.auth.me, null);
    clearServiceWorkerApiCache();
  }, [queryClient]);

  // Global 401 refresh-failure listener: clear server + SW caches and send user to /login.
  useEffect(() => {
    setUnauthorizedListener(() => {
      clearSession();
      if (pathname !== "/login") {
        router.replace("/login");
      }
    });
    return () => setUnauthorizedListener(null);
  }, [clearSession, pathname, router]);

  const login = useCallback(
    async (credentials: LoginRequest): Promise<AuthUser> => {
      const session = await loginApi(credentials);
      queryClient.clear();
      clearServiceWorkerApiCache();
      queryClient.setQueryData(QUERY_KEYS.auth.me, session.user);
      toast.success(`Signed in as ${session.user.name}`);
      return session.user;
    },
    [queryClient]
  );

  const logout = useCallback(
    async (allDevices = false): Promise<void> => {
      try {
        await logoutApi({ allDevices });
      } catch {
        // Proceed with local sign-out even if the session was already expired.
      } finally {
        clearSession();
        toast.success(
          allDevices ? "Signed out from all devices" : "Signed out"
        );
        router.replace("/login");
      }
    },
    [clearSession, router]
  );

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    const result = await meQuery.refetch();
    return result.data ?? null;
  }, [meQuery]);

  const value = useMemo<AuthContextValue>(() => {
    const isAdmin = user?.role === "admin";
    const permissionSet = new Set<string>(user?.permissions ?? []);

    const hasRole = (role: UserRole) => user?.role === role;

    const hasPermission = (permission: Permission) =>
      Boolean(user && (isAdmin || permissionSet.has(permission)));

    const hasAnyPermission = (permissions: Permission[]) =>
      permissions.some((perm) => hasPermission(perm));

    const canAccessEmployee = (employeeId: number) => {
      if (!user) return false;
      if (isAdmin && hasPermission(PERMISSIONS.employeesRead)) return true;
      return (
        hasPermission(PERMISSIONS.employeesRead) &&
        user.employeeId === employeeId
      );
    };

    const canEditEmployee = (employeeId: number) => {
      if (!user) return false;
      if (isAdmin && hasPermission(PERMISSIONS.employeesEdit)) return true;
      return (
        hasPermission(PERMISSIONS.employeesEdit) &&
        user.employeeId === employeeId
      );
    };

    const canUpdateAppointmentStatus = (appointment: Appointment) => {
      if (!user) return false;
      if (isAdmin && hasPermission(PERMISSIONS.appointmentsEdit)) return true;
      return (
        hasPermission(PERMISSIONS.appointmentsEdit) &&
        user.employeeId !== null &&
        appointment.employeeId === user.employeeId
      );
    };

    return {
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      isAdmin,
      login,
      logout,
      refreshUser,
      hasRole,
      hasPermission,
      hasAnyPermission,
      canAccessEmployee,
      canEditEmployee,
      canUpdateAppointmentStatus,
    };
  }, [isLoading, login, logout, refreshUser, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
