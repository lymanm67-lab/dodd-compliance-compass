import { useEffect, useState } from "react";
import { FlaskConical, Database } from "lucide-react";
import { cn } from "@/lib/utils";

interface LiveDemoToggleProps {
  storageKey: string;
  value?: boolean;
  onChange?: (liveMode: boolean) => void;
  className?: string;
}

/**
 * Segmented [Live | Demo] pill toggle. Per-page persistence via localStorage.
 * Default = Demo (preserves existing UX). Use with `useLiveMode(storageKey)`.
 */
export function LiveDemoToggle({ storageKey, value, onChange, className }: LiveDemoToggleProps) {
  const controlled = typeof value === "boolean";
  const [internal, setInternal] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(storageKey) === "live";
  });
  const liveMode = controlled ? (value as boolean) : internal;

  const setMode = (live: boolean) => {
    if (!controlled) setInternal(live);
    try {
      window.localStorage.setItem(storageKey, live ? "live" : "demo");
    } catch {}
    onChange?.(live);
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-muted/40 p-0.5 text-xs font-medium",
        className,
      )}
      role="group"
      aria-label="Live or demo data toggle"
    >
      <button
        type="button"
        onClick={() => setMode(true)}
        aria-pressed={liveMode}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors",
          liveMode
            ? "bg-emerald-500 text-white shadow-sm"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Database className="h-3.5 w-3.5" />
        Live
      </button>
      <button
        type="button"
        onClick={() => setMode(false)}
        aria-pressed={!liveMode}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors",
          !liveMode
            ? "bg-amber-500 text-white shadow-sm"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <FlaskConical className="h-3.5 w-3.5" />
        Demo
      </button>
    </div>
  );
}

/** Per-page Live/Demo state, persisted in localStorage. Defaults to Demo. */
export function useLiveMode(storageKey: string) {
  const [liveMode, setLiveModeState] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(storageKey) === "live";
  });

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey) setLiveModeState(e.newValue === "live");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey]);

  const setLiveMode = (live: boolean) => {
    setLiveModeState(live);
    try {
      window.localStorage.setItem(storageKey, live ? "live" : "demo");
    } catch {}
  };

  return { liveMode, setLiveMode };
}
