import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";
import { Volume2, VolumeX, X, Sparkles, Filter } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const HOW_IT_WORKS_SCRIPT =
  "Here's how Focus O-S works for you. " +
  "Focus O-S lets you filter the app to show only what's relevant to your provider type. " +
  "The setup wizard helps you select your type, like Group Home or Adult Day Support. " +
  "Once selected, the sidebar instantly updates to show only the pages that matter for your work. " +
  "If you operate multiple provider types, you can create separate agency profiles for each one and switch between them anytime. " +
  "You'll also see a filter badge in the sidebar footer that lets you toggle between your filtered view and the full list. " +
  "This way, you stay focused on what matters most for each agency.";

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

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">How It Works</h4>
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
        <p className="text-xs text-muted-foreground leading-relaxed">
          FocusOS filters the app to show only what's relevant to your provider type. Multi-provider? Create separate agency profiles and switch between them. A <Filter className="h-3 w-3 inline mx-0.5" /> filter badge in the sidebar footer toggles between filtered and full views.
        </p>
      </div>

      <div className="flex items-center justify-end mt-2">
        <Button variant="ghost" size="sm" onClick={handleDismiss} className="text-xs text-muted-foreground h-7">
          Got it, don't show again
        </Button>
      </div>
    </div>
  );
}
