import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";
import { Volume2, VolumeX, X, Sparkles, Filter } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const HOW_IT_WORKS_SCRIPT =
  "Here's how Focus O-S works for you. " +
  "When you first arrive, the setup wizard helps you select your provider type, like Group Home or Adult Day Support. " +
  "Once selected, the sidebar instantly filters from over 90 pages down to only the ones relevant to your work. " +
  "You'll see a filter badge in the sidebar footer that lets you toggle between your filtered view and the full list anytime. " +
  "This way, you stay focused on what matters most for your agency.";

export function HowItWorksTTSBanner() {
  const { user } = useAuth();
  const storageKey = user ? `focusos-howit-dismissed-${user.id}` : null;
  const [dismissed, setDismissed] = useState(() => {
    if (!storageKey) return false;
    return localStorage.getItem(storageKey) === "true";
  });
  const [speaking, setSpeaking] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync dismissed state when user changes
  useEffect(() => {
    if (storageKey) {
      setDismissed(localStorage.getItem(storageKey) === "true");
    }
  }, [storageKey]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      stopSpeaking();
    };
  }, []);

  if (dismissed || !user) return null;

  const handlePlay = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    } else {
      speakText(HOW_IT_WORKS_SCRIPT);
      setSpeaking(true);
      intervalRef.current = setInterval(() => {
        if (!isSpeaking()) {
          setSpeaking(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
        }
      }, 500);
    }
  };

  const handleDismiss = () => {
    stopSpeaking();
    setSpeaking(false);
    if (storageKey) localStorage.setItem(storageKey, "true");
    setDismissed(true);
  };

  return (
    <div className="relative rounded-lg border border-primary/20 bg-primary/5 p-4 mb-6 animate-in fade-in slide-in-from-top-2 duration-500">
      <button
        onClick={handleDismiss}
        className="absolute top-2 right-2 p-1 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Dismiss"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0 mt-0.5">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-1.5">
            How It Works
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            After selecting your provider type, the sidebar filters from <strong>90+ pages</strong> to only the relevant ones.
            A <Filter className="h-3 w-3 inline mx-0.5" /> filter badge in the sidebar footer lets you toggle between filtered and full views anytime.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handlePlay}
          className={cn(
            "gap-1.5 flex-shrink-0 text-xs",
            speaking && "border-primary text-primary"
          )}
        >
          {speaking ? (
            <>
              <VolumeX className="h-3.5 w-3.5" /> Stop
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5" /> Listen
            </>
          )}
        </Button>
      </div>

      <div className="flex items-center justify-end mt-2">
        <Button variant="ghost" size="sm" onClick={handleDismiss} className="text-xs text-muted-foreground h-7">
          Got it, don't show again
        </Button>
      </div>
    </div>
  );
}
