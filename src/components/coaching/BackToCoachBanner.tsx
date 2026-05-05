import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, GraduationCap } from "lucide-react";

/**
 * Shows a "Back to Coaching" banner when the user arrives via ?from=coach
 * (e.g., clicked a topic link from the Coaching Portal).
 */
export function BackToCoachBanner() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  if (params.get("from") !== "coach") return null;

  return (
    <div className="sticky top-0 z-40 border-b border-indigo-500/20 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-indigo-700 dark:text-indigo-300">
          <GraduationCap className="h-4 w-4" />
          <span className="font-medium">Coaching Topic</span>
          <span className="hidden sm:inline text-muted-foreground">— exploring this topic from your session</span>
        </div>
        <Link
          to="/coaching-portal"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-700 dark:text-indigo-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Coaching
        </Link>
      </div>
    </div>
  );
}
