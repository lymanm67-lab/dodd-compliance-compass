import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// IMPORTANT: bump this whenever we need to guarantee clients drop a stale Service Worker.
// This is intentionally duplicated from the App router comment so UpdatePrompt can run
// before anything else and force a one-time hard reset when versions change.
const APP_BUILD_ID = "app-router-v1.1.15";

// Detect iOS for special handling
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || 
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Force clear all caches on startup to prevent stale content
async function clearAllCaches() {
  if ("caches" in window) {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
      console.log("[UpdatePrompt] Cleared all caches on startup:", cacheNames.length);
      return true;
    } catch (e) {
      console.warn("[UpdatePrompt] Failed to clear caches:", e);
      return false;
    }
  }
  return false;
}

// iOS-specific: Force reload with cache bypass
function forceIOSReload() {
  // iOS Safari requires special handling - add timestamp to bypass cache
  const url = new URL(window.location.href);
  url.searchParams.set('_refresh', Date.now().toString());
  window.location.href = url.toString();
}

function isStandalonePwa(): boolean {
  try {
    return window.matchMedia?.("(display-mode: standalone)")?.matches ?? false;
  } catch {
    return false;
  }
}

/**
 * iOS standalone PWAs can intermittently boot into an older SW-controlled shell until
 * the user interacts (at which point the new controller takes over).
 *
 * To prevent that, do a one-time-per-tab-session fresh start:
 *  - unregister all service workers
 *  - clear Cache Storage
 *  - reload with a cache-busting param
 */
async function ensureIOSFreshStart() {
  if (!isIOS) return;
  if (!isStandalonePwa()) return;
  if (!("serviceWorker" in navigator)) return;

  // One-time guard per tab session (per build)
  const sessionKey = `__cc_ios_fresh_start_done__:${APP_BUILD_ID}`;
  if (sessionStorage.getItem(sessionKey) === "true") return;

  try {
    // If we are already NOT controlled by a service worker, don't be destructive.
    // (This avoids unnecessary reloads.)
    if (!navigator.serviceWorker.controller) {
      sessionStorage.setItem(sessionKey, "true");
      return;
    }

    console.log("[UpdatePrompt] iOS fresh start: unregistering SW + clearing caches");
    sessionStorage.setItem(sessionKey, "true");

    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
    await clearAllCaches();
    forceIOSReload();
  } catch (e) {
    console.warn("[UpdatePrompt] iOS fresh start failed:", e);
    // Best-effort fallback
    forceIOSReload();
  }
}

async function hardResetIfBuildChanged() {
  // Avoid infinite loops: only allow one reset per build per tab session.
  const sessionKey = `__cc_hard_reset_done__:${APP_BUILD_ID}`;
  if (sessionStorage.getItem(sessionKey) === "true") return;

  const storedBuild = localStorage.getItem("appBuildId");
  if (storedBuild === APP_BUILD_ID) return;

  try {
    console.log("[UpdatePrompt] Build changed", { from: storedBuild, to: APP_BUILD_ID, isIOS });

    // Mark before doing anything destructive to prevent reload loops.
    sessionStorage.setItem(sessionKey, "true");
    localStorage.setItem("appBuildId", APP_BUILD_ID);

    // Unregister any old service workers so they can't keep serving stale HTML/JS.
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
      console.log("[UpdatePrompt] Unregistered service workers:", regs.length);
    }

    // Clear all caches so any previously cached bundles are gone.
    await clearAllCaches();

    // iOS needs special reload handling
    if (isIOS) {
      forceIOSReload();
    } else {
      window.location.reload();
    }
  } catch (e) {
    console.warn("[UpdatePrompt] Hard reset failed:", e);
    // Still attempt a basic reload.
    if (isIOS) {
      forceIOSReload();
    } else {
      window.location.reload();
    }
  }
}

export function UpdatePrompt() {
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  // Periodic update check for iOS (which doesn't handle SW updates well in background)
  const checkForUpdates = useCallback(async () => {
    if ("serviceWorker" in navigator && registration) {
      try {
        await registration.update();
        console.log("[UpdatePrompt] Periodic update check completed");
      } catch (e) {
        console.warn("[UpdatePrompt] Update check failed:", e);
      }
    }
  }, [registration]);

  useEffect(() => {
    // iOS installed PWAs can intermittently boot into a stale SW-controlled shell.
    // Do a one-time fresh start per session to ensure we're always on the latest build.
    ensureIOSFreshStart();

    // If the build changed, force-drop any old SW/caches once.
    hardResetIfBuildChanged();

    // Clear caches immediately on mount to prevent stale content
    clearAllCaches();

    // Check for service worker updates
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        setRegistration(reg);
        
        // Force check for updates immediately
        reg.update().catch(console.warn);
        
        // Check for waiting worker (new version ready)
        if (reg.waiting) {
          console.log("[UpdatePrompt] Found waiting service worker on load");
          setShowUpdatePrompt(true);
          // On iOS, auto-activate waiting SW for better UX
          if (isIOS && reg.waiting) {
            reg.waiting.postMessage({ type: "SKIP_WAITING" });
          }
        }

        // Listen for new service worker installation
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          console.log("[UpdatePrompt] New service worker found, state:", newWorker?.state);
          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              console.log("[UpdatePrompt] SW state changed to:", newWorker.state);
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                // New version available
                setShowUpdatePrompt(true);
                // On iOS, auto-activate for better UX
                if (isIOS) {
                  newWorker.postMessage({ type: "SKIP_WAITING" });
                }
              }
            });
          }
        });
      });

      // Handle controller change (after skip waiting)
      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        console.log("[UpdatePrompt] Controller changed, refreshing:", !refreshing);
        if (!refreshing) {
          refreshing = true;
          if (isIOS) {
            forceIOSReload();
          } else {
            window.location.reload();
          }
        }
      });
    }
  }, []);

  // iOS: Check for updates more frequently (every 30 seconds when visible)
  useEffect(() => {
    if (!isIOS) return;
    
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        checkForUpdates();
      }
    }, 30000); // Check every 30 seconds on iOS

    // Also check when app becomes visible (user switches back to PWA)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("[UpdatePrompt] iOS app became visible, checking for updates");
        checkForUpdates();
        clearAllCaches(); // Clear caches when returning to app
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [checkForUpdates]);

  const handleUpdate = async () => {
    // Clear all caches first
    await clearAllCaches();
    
    if (registration?.waiting) {
      // Tell the waiting service worker to skip waiting
      registration.waiting.postMessage({ type: "SKIP_WAITING" });
    } else {
      // Fallback: force reload
      if (isIOS) {
        forceIOSReload();
      } else {
        window.location.reload();
      }
    }
  };

  const handleDismiss = () => {
    setShowUpdatePrompt(false);
  };

  return (
    <AnimatePresence>
      {showUpdatePrompt && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50"
        >
          <div className="bg-card border border-border rounded-lg shadow-lg p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <RefreshCw className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground text-sm">Update Available</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  A new version of Compliance Compass is ready. Refresh to get the latest features and fixes.
                </p>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" onClick={handleUpdate} className="gap-1">
                    <RefreshCw className="h-3 w-3" />
                    Refresh Now
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleDismiss}>
                    Later
                  </Button>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 flex-shrink-0"
                onClick={handleDismiss}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
