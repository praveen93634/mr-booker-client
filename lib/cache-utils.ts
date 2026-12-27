import type { QueryClient } from "@tanstack/react-query";

export function clearServiceWorkerApiCache(): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }
  navigator.serviceWorker.controller?.postMessage({ type: "CLEAR_API_CACHE" });
}

export async function clearAllBrowserCaches(): Promise<void> {
  if (typeof caches !== "undefined") {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
  }
  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    navigator.serviceWorker.controller?.postMessage({
      type: "CLEAR_ALL_CACHES",
    });
  }
}

export async function clearFullClientCache(
  queryClient: QueryClient
): Promise<void> {
  queryClient.clear();
  await clearAllBrowserCaches();
}
