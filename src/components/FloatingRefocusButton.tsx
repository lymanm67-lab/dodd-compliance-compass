import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FloatingRefocusButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showTooltip, setShowTooltip] = useState(false);

  // Hide on the focus mode page itself — it's redundant and blocks content
  if (location.pathname.startsWith("/agency-focus-mode")) {
    return null;
  }

  const handleClick = () => {
    navigate("/agency-focus-mode");
    // Set the tab to refocus via localStorage
    try {
      localStorage.setItem("focusModeTab", JSON.stringify("refocus"));
    } catch {}
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            className="bg-popover border border-border rounded-lg shadow-lg p-3 max-w-[200px]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-foreground">Lost focus?</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Tap to start a quick recovery flow and get back on track.
                </p>
              </div>
              <button onClick={() => setShowTooltip(false)} className="shrink-0">
                <X className="h-3 w-3 text-muted-foreground" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 200, damping: 15 }}
      >
        <Button
          onClick={handleClick}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          className="h-12 w-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 hover:from-amber-500 hover:to-amber-700 text-white shadow-lg shadow-amber-500/30 p-0"
          title="Refocus Now"
        >
          <RotateCcw className="h-5 w-5" />
        </Button>
      </motion.div>
    </div>
  );
}
