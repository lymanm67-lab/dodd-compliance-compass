import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronDown, ChevronUp, MapPin, X } from "lucide-react";
import {
  findInstructionForPath,
  PATHWAY_BANNER_DISMISS_KEY,
} from "@/lib/pathwayInstructions";

const PATHWAY_BANNER_EXPANDED_KEY = "pathwayBannerExpanded";

/**
 * PathwayBanner
 *
 * A permanent inline banner shown at the top of any page that maps to a
 * My Pathway step — even if the user did NOT arrive via /pathway. Lists the
 * exact actions to complete on this page and provides a one-click way back
 * to /pathway.
 *
 * Dismissible per-session via sessionStorage so it doesn't nag once the user
 * has read it.
 */
export function PathwayBanner() {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const instruction = useMemo(
    () => findInstructionForPath(location.pathname),
    [location.pathname]
  );

  // Re-read dismiss + expanded state per route
  useEffect(() => {
    if (!instruction) return;
    try {
      setDismissed(
        window.sessionStorage.getItem(
          PATHWAY_BANNER_DISMISS_KEY + ":" + instruction.stepId
        ) === "true"
      );
      const exp = window.localStorage.getItem(PATHWAY_BANNER_EXPANDED_KEY);
      setExpanded(exp === null ? true : exp === "true");
    } catch {
      setDismissed(false);
    }
  }, [instruction]);

  if (!instruction || dismissed) return null;

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(
        PATHWAY_BANNER_DISMISS_KEY + ":" + instruction.stepId,
        "true"
      );
    } catch {
      // ignore
    }
    setDismissed(true);
  };

  const toggleExpanded = () => {
    const next = !expanded;
    setExpanded(next);
    try {
      window.localStorage.setItem(PATHWAY_BANNER_EXPANDED_KEY, String(next));
    } catch {
      // ignore
    }
  };

  return (
    <div className="border-b border-primary/30 bg-primary/5">
      <div className="container max-w-7xl mx-auto px-4 py-3 flex items-start gap-3">
        <div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
          <MapPin className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
            <span className="text-[10px] uppercase tracking-wide font-semibold text-primary">
              My Pathway · {instruction.label}
            </span>
            {!expanded && (
              <span className="text-xs text-muted-foreground truncate">
                — {instruction.steps.length} step{instruction.steps.length === 1 ? "" : "s"} to complete
              </span>
            )}
          </div>
          {expanded && (
            <>
              <p className="text-xs font-medium text-muted-foreground mb-1">
                What to do on this page:
              </p>
              <ol className="list-decimal list-inside space-y-0.5 text-xs text-foreground/90">
                {instruction.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </>
          )}
        </div>
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 shrink-0">
          <Button asChild size="sm" variant="default">
            <Link to="/pathway">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Back to My Pathway
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={toggleExpanded}
            aria-label={expanded ? "Collapse pathway banner" : "Expand pathway banner"}
            title={expanded ? "Show short version" : "Show full steps"}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleDismiss}
            aria-label="Hide pathway banner"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default PathwayBanner;
