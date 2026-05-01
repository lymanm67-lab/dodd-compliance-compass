import { FlaskConical } from "lucide-react";

interface DemoDataBadgeProps {
  message?: string;
  className?: string;
}

/**
 * Inline notice banner indicating that the data shown is sample/demo data,
 * not live records from the database. Use as a static, always-visible badge
 * for pages with hardcoded mock data arrays.
 */
export function DemoDataBadge({
  message = "The records shown below are sample data for preview purposes only. Add your own data to replace them.",
  className = "",
}: DemoDataBadgeProps) {
  return (
    <div
      className={`flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200 ${className}`}
      role="note"
      aria-label="Demo data notice"
    >
      <FlaskConical className="h-4 w-4 mt-0.5 shrink-0 text-amber-400" />
      <span>
        <strong>Demo data:</strong> {message}
      </span>
    </div>
  );
}

interface DemoDataIndicatorProps {
  show?: boolean;
  label?: string;
  clearedLabel?: string;
  className?: string;
  showActions?: boolean;
  showGlow?: boolean;
}

/**
 * Toggleable demo-mode indicator tied to the global `useDemo` hook.
 * Shows a label when demo data is loaded, and an optional cleared-state label
 * when demo mode is on but data has not been loaded.
 */
export function DemoDataIndicator({
  show = true,
  label = "Viewing sample data",
  clearedLabel,
  className = "",
  showActions = true,
  showGlow = false,
}: DemoDataIndicatorProps) {
  const text = show ? label : clearedLabel;
  if (!text) return null;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-200 ${
        showGlow ? "shadow-[0_0_20px_hsl(45_100%_60%/0.3)]" : ""
      } ${className}`}
      role="note"
      aria-label="Demo mode indicator"
    >
      <FlaskConical className="h-3.5 w-3.5 text-amber-400" />
      <span>{text}</span>
    </div>
  );
}
