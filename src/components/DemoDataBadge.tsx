import { FlaskConical } from "lucide-react";

interface DemoDataBadgeProps {
  message?: string;
  className?: string;
}

/**
 * Inline notice banner indicating that the data shown is sample/demo data,
 * not live records from the database.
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
