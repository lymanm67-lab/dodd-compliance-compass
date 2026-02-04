import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    <Card className="bg-amber-500/10 border-amber-500/30 mb-6">
      <CardContent className="py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
              <Sparkles className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">Demo Mode Preview</p>
              <p className="text-xs text-muted-foreground">
                Listen to learn how the Snapshot tool works
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {isLoading ? (
              <Button variant="outline" disabled size="sm" className="gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </Button>
            ) : isPlaying ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={speak}
                  className="gap-2"
                >
                  {isPaused ? (
                    <>
                      <Play className="h-4 w-4" />
                      Resume
                    </>
                  ) : (
                    <>
                      <Pause className="h-4 w-4" />
                      Pause
                    </>
                  )}
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  className="h-8 w-8"
                  onClick={stop}
                >
                  <VolumeX className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={speak}
                className="gap-2 border-amber-500/50 hover:bg-amber-500/10"
              >
                <Volume2 className="h-4 w-4" />
                Listen
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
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
              <div className="mt-4 pt-4 border-t border-amber-500/20">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-sm text-foreground">About Demo Mode</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => setIsExpanded(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="text-sm text-muted-foreground space-y-3">
                  <p>
                    You're viewing <strong className="text-foreground">sample compliance results</strong> to see how the Snapshot tool works.
                  </p>
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Traffic light indicators:</p>
                    <ul className="space-y-1 ml-4">
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[hsl(var(--traffic-green))]"></span>
                        <strong>Green</strong> — Compliance strength
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[hsl(var(--traffic-yellow))]"></span>
                        <strong>Yellow</strong> — Needs attention
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[hsl(var(--traffic-red))]"></span>
                        <strong>Red</strong> — Critical focus area
                      </li>
                    </ul>
                  </div>
                  <p>
                    Click <strong className="text-accent">"Take Real Snapshot"</strong> when you're ready to complete your own assessment.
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
