import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// IMPORTANT: bump this whenever we need to guarantee clients drop a stale Service Worker.
// This is intentionally duplicated from the App router comment so UpdatePrompt can run
// before anything else and force a one-time hard reset when versions change.
const APP_BUILD_ID = "app-router-v1.1.10";

// Force clear all caches on startup to prevent stale content
async function clearAllCaches() {
  if ("caches" in window) {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
      console.log("[UpdatePrompt] Cleared all caches on startup");
    } catch (e) {
      console.warn("[UpdatePrompt] Failed to clear caches:", e);
    }
  }
}

async function hardResetIfBuildChanged() {
  // Avoid infinite loops: only allow one reset per build per tab session.
  const sessionKey = `__cc_hard_reset_done__:${APP_BUILD_ID}`;
  if (sessionStorage.getItem(sessionKey) === "true") return;

  const storedBuild = localStorage.getItem("appBuildId");
  if (storedBuild === APP_BUILD_ID) return;

  try {
    console.log("[UpdatePrompt] Build changed", { from: storedBuild, to: APP_BUILD_ID });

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

    // Force a reload (new SW can be installed again after load).
    window.location.reload();
  } catch (e) {
    console.warn("[UpdatePrompt] Hard reset failed:", e);
    // Still attempt a basic reload.
    window.location.reload();
  }
}

export function UpdatePrompt() {
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    // If the build changed, force-drop any old SW/caches once.
    hardResetIfBuildChanged();

    // Clear caches immediately on mount to prevent stale content
    clearAllCaches();

    // Check for service worker updates
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        setRegistration(reg);
        
        // Force check for updates
        reg.update().catch(console.warn);
        
        // Check for waiting worker (new version ready)
        if (reg.waiting) {
          setShowUpdatePrompt(true);
        }

        // Listen for new service worker installation
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                // New version available
                setShowUpdatePrompt(true);
              }
            });
          }
        });
      });

      // Handle controller change (after skip waiting)
      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
    }
  }, []);

  const handleUpdate = () => {
    if (registration?.waiting) {
      // Tell the waiting service worker to skip waiting
      registration.waiting.postMessage({ type: "SKIP_WAITING" });
    } else {
      // Fallback: just reload the page
      window.location.reload();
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
