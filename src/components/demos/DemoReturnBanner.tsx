import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePreviewMode } from "@/hooks/usePreviewMode";

const STORAGE_KEY = "focusos:demo-return";

export interface DemoReturnContext {
  demoPath: string;
  demoTitle: string;
  step: number;
}

/** Call from DemoPlayer when user opens a feature live, so we know where to send them back. */
export function setDemoReturn(ctx: DemoReturnContext) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ctx));
  } catch {}
}

export function clearDemoReturn() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {}
}

function readDemoReturn(): DemoReturnContext | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoReturnContext;
  } catch {
    return null;
  }
}

/**
 * Floating "Back to Demo" pill shown on every feature page when the user
 * arrived from a Cinematic Demo via "Open this feature live".
 *
 * Hides itself when:
 *  - Preview mode is off
 *  - User is currently on the demo page itself or the demos hub
 *  - User dismisses it
 */
export function DemoReturnBanner() {
  const { isPreviewMode } = usePreviewMode();
  const location = useLocation();
  const [ctx, setCtx] = useState<DemoReturnContext | null>(null);
  const [dismissed, setDismissed] = useState(false);

  // Re-read on every route change
  useEffect(() => {
    setCtx(readDemoReturn());
    setDismissed(false);
  }, [location.pathname]);

  if (!isPreviewMode || !ctx || dismissed) return null;

  // Don't show on the demo page itself or the hub
  if (location.pathname === ctx.demoPath) return null;
  if (location.pathname === "/demos") return null;
  if (location.pathname.startsWith("/demo/")) return null;

  const returnHref = `${ctx.demoPath}?step=${ctx.step}`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.9 }}
        transition={{ type: "spring", damping: 18, stiffness: 280 }}
        className="fixed bottom-4 left-4 z-[60] flex items-center gap-1 rounded-full bg-foreground text-background shadow-2xl border border-foreground/10 pl-1 pr-1 py-1 max-w-[calc(100vw-2rem)]"
        role="region"
        aria-label="Return to demo"
      >
        <Link
          to={returnHref}
          onClick={() => clearDemoReturn()}
          className="flex items-center gap-2 pl-3 pr-3 py-1.5 rounded-full hover:bg-background/10 transition-colors min-w-0"
        >
          <ArrowLeft className="h-4 w-4 flex-shrink-0" />
          <span className="text-sm font-medium whitespace-nowrap">Back to demo</span>
          <span className="hidden sm:inline text-xs opacity-70 truncate max-w-[200px]">
            · {ctx.demoTitle}
          </span>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDismissed(true);
            clearDemoReturn();
          }}
          className="h-7 w-7 p-0 rounded-full hover:bg-background/10 text-background"
          aria-label="Dismiss"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </motion.div>
    </AnimatePresence>
  );
}
