import { useEffect, useRef, useCallback } from "react";

const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes of inactivity
const ACTIVITY_EVENTS = ["mousedown", "keydown", "scroll", "touchstart"];

/**
 * Clears all caches except auth-related and critical user progress data
 */
export async function invalidateAppCache() {
  try {
    // Clear service worker caches
    if ("caches" in window) {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
      );
    }

    // Clear localStorage app data (but keep auth + critical user progress)
    const keysToKeep = [
      "sb-",
      "supabase",
      "auth",
      "gamePlanProgress",
      "gamePlanTaskDetails",
      "gamePlanComplete",
      "fdc_cache_enabled",
      // Agency lifecycle progress
      "sustaining-agency-checklist",
      "sustaining-agency-assessment",
      "succession-planning-checklist",
      "lifecycle-streak",
      "lifecycle-last-activity",
    ];
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const keep = keysToKeep.some((k) =>
        k.endsWith("-") ? key.startsWith(k) : key === k || key.startsWith(k)
      );
      if (!keep) keysToRemove.push(key);
    }

    keysToRemove.forEach(key => localStorage.removeItem(key));

    // Clear sessionStorage
    sessionStorage.clear();

    console.log("[CacheManager] App cache invalidated");
  } catch (error) {
    console.error("[CacheManager] Error clearing cache:", error);
  }
}

/**
 * Triggers a soft refresh of the page to load fresh content
 */
export function softRefresh() {
  // Use replace to avoid adding to history stack
  window.location.replace(window.location.href);
}

/**
 * Hook to manage automatic cache invalidation on login and idle refresh
 */
export function useCacheManager(options: {
  enableIdleRefresh?: boolean;
  idleTimeoutMs?: number;
} = {}) {
  const { enableIdleRefresh = true, idleTimeoutMs = IDLE_TIMEOUT_MS } = options;
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  const resetIdleTimer = useCallback(() => {
    lastActivityRef.current = Date.now();

    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }

    if (enableIdleRefresh) {
      idleTimerRef.current = setTimeout(() => {
        console.log("[CacheManager] Idle timeout reached, refreshing...");
        invalidateAppCache().then(() => {
          softRefresh();
        });
      }, idleTimeoutMs);
    }
  }, [enableIdleRefresh, idleTimeoutMs]);

  // Set up idle detection
  useEffect(() => {
    if (!enableIdleRefresh) return;

    // Initial timer setup
    resetIdleTimer();

    // Add activity listeners
    ACTIVITY_EVENTS.forEach(event => {
      window.addEventListener(event, resetIdleTimer, { passive: true });
    });

    // Also reset on visibility change (user returns to tab)
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const idleTime = Date.now() - lastActivityRef.current;
        // If idle for more than the timeout while tab was hidden, refresh
        if (idleTime >= idleTimeoutMs) {
          console.log("[CacheManager] Tab became visible after idle period, refreshing...");
          invalidateAppCache().then(() => {
            softRefresh();
          });
        } else {
          resetIdleTimer();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      ACTIVITY_EVENTS.forEach(event => {
        window.removeEventListener(event, resetIdleTimer);
      });
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enableIdleRefresh, idleTimeoutMs, resetIdleTimer]);

  return {
    invalidateCache: invalidateAppCache,
    softRefresh,
    resetIdleTimer,
  };
}
