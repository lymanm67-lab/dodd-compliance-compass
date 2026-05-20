import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PreviewBannerProps {
  /** Defaults to "Preview – data not saved" */
  message?: string;
  /** Unique key for per-session dismissal */
  storageKey?: string;
  className?: string;
}

/**
 * Amber preview banner shown above features that are not yet fully wired
 * to real persistence / external systems. Dismissible per session.
 */
export function PreviewBanner({
  message = "Preview – data not saved",
  storageKey,
  className = "",
}: PreviewBannerProps) {
  const sessionKey = storageKey ? `preview-banner-dismissed:${storageKey}` : null;
  const [dismissed, setDismissed] = useState(() => {
    if (!sessionKey) return false;
    try {
      return sessionStorage.getItem(sessionKey) === "1";
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100 ${className}`}
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
      <div className="flex-1 text-sm font-medium leading-snug">{message}</div>
      {sessionKey && (
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-amber-900 hover:bg-amber-100 dark:text-amber-100"
          onClick={() => {
            try {
              sessionStorage.setItem(sessionKey, "1");
            } catch {}
            setDismissed(true);
          }}
          aria-label="Dismiss preview notice"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}

export default PreviewBanner;
