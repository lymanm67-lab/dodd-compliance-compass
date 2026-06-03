import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePausePrepConfig } from "@/hooks/usePausePrepConfig";
import { useAuth } from "@/hooks/useAuth";

const DISMISS_KEY = "pause_prep_banner_dismissed_v1";

export function PausePrepBanner() {
  const { config } = usePausePrepConfig();
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(localStorage.getItem(DISMISS_KEY) === "1");
  }, []);

  if (!config?.banner_enabled || dismissed) return null;

  const refLink = user ? `/dodd-pause-prep?ref=${user.id}` : "/dodd-pause-prep";

  return (
    <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-3">
        <AlertCircle className="h-4 w-4 text-amber-700 shrink-0" />
        <p className="text-sm text-slate-900 flex-1">
          <span className="font-semibold">DODD New Provider Pause is active.</span>{" "}
          <span className="hidden sm:inline">
            {config.banner_message || "Know someone preparing to apply? Refer them to Pause Prep."}
          </span>
        </p>
        <Button asChild size="sm" variant="default" className="bg-amber-600 hover:bg-amber-700 text-white">
          <Link to={refLink}>{user ? "Refer a Future Provider" : "Get Prep Track"}</Link>
        </Button>
        <button
          onClick={() => {
            localStorage.setItem(DISMISS_KEY, "1");
            setDismissed(true);
          }}
          className="text-amber-700 hover:text-amber-900 shrink-0"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
