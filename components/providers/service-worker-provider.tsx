"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { clearFullClientCache } from "@/lib/cache-utils";

export { clearServiceWorkerApiCache } from "@/lib/cache-utils";

export interface ServiceWorkerContextValue {
  isOnline: boolean;
  isSupported: boolean;
  isReady: boolean;
  clearCachedData: () => Promise<void>;
}

const ServiceWorkerContext = createContext<ServiceWorkerContextValue>({
  isOnline: true,
  isSupported: false,
  isReady: false,
  clearCachedData: async () => {},
});

function subscribeOnlineStatus(callback: () => void): () => void {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot(): boolean {
  return navigator.onLine;
}

function getServerOnlineSnapshot(): boolean {
  return true;
}

interface ServiceWorkerProviderProps {
  children: ReactNode;
}

export function ServiceWorkerProvider({
  children,
}: ServiceWorkerProviderProps) {
  const queryClient = useQueryClient();
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getServerOnlineSnapshot
  );
  const [isReady, setIsReady] = useState(false);

  const isSupported =
    typeof navigator !== "undefined" && "serviceWorker" in navigator;

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    // Unregister any leftover service worker in dev so HMR never serves stale builds.
    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((reg) => reg.unregister())))
        .catch(() => {});
      if (typeof caches !== "undefined") {
        caches
          .keys()
          .then((keys) =>
            Promise.all(
              keys
                .filter((k) => k.startsWith("mrbooker-"))
                .map((k) => caches.delete(k))
            )
          )
          .catch(() => {});
      }
      return;
    }

    let cancelled = false;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        registration.update().catch(() => {});
        if (!cancelled) setIsReady(true);
      })
      .catch(() => {
        // Ignore registration errors in unsupported or restricted environments.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const clearCachedData = useCallback(async () => {
    await clearFullClientCache(queryClient);
    toast.success("Saved data cleared");
  }, [queryClient]);

  const value = useMemo<ServiceWorkerContextValue>(
    () => ({ isOnline, isSupported, isReady, clearCachedData }),
    [clearCachedData, isOnline, isReady, isSupported]
  );

  return (
    <ServiceWorkerContext.Provider value={value}>
      {children}
    </ServiceWorkerContext.Provider>
  );
}

export function useServiceWorker(): ServiceWorkerContextValue {
  return useContext(ServiceWorkerContext);
}
