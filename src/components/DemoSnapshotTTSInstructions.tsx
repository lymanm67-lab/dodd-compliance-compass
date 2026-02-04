import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Pause, Play, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";

const DEMO_INSTRUCTIONS_TEXT = `
Welcome to the FocusOS Snapshot Demo Mode. You're viewing sample compliance results to see how the Snapshot tool works.

These results show a realistic example of an Ohio HCBS provider assessment across the five SCALE domains: Structure, Compliance, Accountability, Leadership, and Excellence.

In this demo, you can see:
- Green areas indicate compliance strengths
- Yellow areas need attention but aren't critical
- Red areas require immediate focus

Each domain shows recommendations based on the traffic-light status. This is exactly what your real results will look like after completing the assessment.

When you're ready to take your own Snapshot, click "Take Real Snapshot" to exit demo mode and begin your assessment.
`;

export function DemoSnapshotTTSInstructions() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback(async () => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }

    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    setIsLoading(true);
    window.speechSynthesis.cancel();
    await waitForVoices();

    const utterance = createNaturalUtterance(DEMO_INSTRUCTIONS_TEXT.trim());
    utteranceRef.current = utterance;

    utterance.onstart = () => {
      setIsLoading(false);
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = (event) => {
      console.error("Speech synthesis error:", event);
      setIsLoading(false);
      setIsPlaying(false);
      setIsPaused(false);
      toast.error("Failed to play instructions. Please try again.");
    };

    window.speechSynthesis.speak(utterance);
  }, [isPlaying, isPaused]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  return (
    <Card className="bg-amber-500/10 border-amber-500/30 mb-4 sm:mb-6">
      <CardContent className="py-2 sm:py-4 px-2 sm:px-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
              <Sparkles className="h-3.5 w-3.5 sm:h-5 sm:w-5 text-amber-600" />
            </div>
            <div className="min-w-0">
              <Badge className="bg-amber-500 text-white mb-0.5 text-[10px] sm:text-xs px-1.5 sm:px-2.5">Demo Mode Preview</Badge>
              <p className="text-[10px] sm:text-sm text-muted-foreground truncate">
                Listen to learn how Snapshot works
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            {isLoading ? (
              <Button variant="outline" disabled size="sm" className="gap-1 sm:gap-2 h-7 sm:h-9 px-2 sm:px-3 text-[10px] sm:text-sm">
                <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                <span className="hidden xs:inline">Loading...</span>
              </Button>
            ) : isPlaying ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={speak}
                  className="gap-1 sm:gap-2 h-7 sm:h-9 px-2 sm:px-3 text-[10px] sm:text-sm"
                >
                  {isPaused ? (
                    <>
                      <Play className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="hidden xs:inline">Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="hidden xs:inline">Pause</span>
                    </>
                  )}
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  onClick={stop}
                >
                  <VolumeX className="h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={speak}
                className="gap-1 sm:gap-2 border-amber-500/50 hover:bg-amber-500/10 h-7 sm:h-9 px-2 sm:px-3 text-[10px] sm:text-sm"
              >
                <Volume2 className="h-3 w-3 sm:h-4 sm:w-4" />
                Listen
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-7 sm:h-9 px-2 sm:px-3 text-[10px] sm:text-sm"
            >
              {isExpanded ? "Hide" : "Read"}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-amber-500/20">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-xs sm:text-sm text-foreground">About Demo Mode</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 sm:h-6 sm:w-6"
                    onClick={() => setIsExpanded(false)}
                  >
                    <X className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
                <div className="text-[10px] sm:text-sm text-muted-foreground space-y-2 sm:space-y-3">
                  <p>
                    You're viewing <strong className="text-foreground">sample compliance results</strong> to see how the Snapshot tool works.
                  </p>
                  <div className="space-y-1 sm:space-y-2">
                    <p className="font-medium text-foreground">Traffic light indicators:</p>
                    <ul className="space-y-1 ml-3 sm:ml-4">
                      <li className="flex items-center gap-1.5 sm:gap-2">
                        <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-[hsl(var(--traffic-green))]"></span>
                        <strong>Green</strong> — Compliance strength
                      </li>
                      <li className="flex items-center gap-1.5 sm:gap-2">
                        <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-[hsl(var(--traffic-yellow))]"></span>
                        <strong>Yellow</strong> — Needs attention
                      </li>
                      <li className="flex items-center gap-1.5 sm:gap-2">
                        <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-[hsl(var(--traffic-red))]"></span>
                        <strong>Red</strong> — Critical focus area
                      </li>
                    </ul>
                  </div>
                  <p>
                    Click <strong className="text-accent">"Take Real Snapshot"</strong> when ready.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
