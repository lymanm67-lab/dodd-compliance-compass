import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Pause, Play, Loader2, CircleOff, ChevronDown, ChevronUp, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const ICANT_CYCLE_NARRATION = `
The I CAN'T Cycle represents the self-defeating patterns that keep DODD agency leaders stuck. Understanding these patterns is the first step to breaking free.

Let's explore each letter of I CAN'T:

The letter I stands for Inaction. The inner voice says "I will wait and see." This pattern shows up when you postpone policy updates, delay staff training, or wait until citations force your hand. Inaction feels safe, but it actually creates more stress as problems compound.

The letter C stands for Cost Focus. The inner voice says "It costs too much." This is when you focus only on expenses rather than the true cost of non-compliance. You might skip training investments, understaff to save money, or avoid system upgrades. But citations, turnover, and crisis management cost far more in the long run.

The letter A stands for Authority Seeking. The inner voice says "I need permission." This shows up when you wait for DODD guidance on every issue instead of leading proactively. You don't empower supervisors to make decisions. This creates bottlenecks and delays necessary action.

The letter N stands for Not Needed. The inner voice says "We don't need help." You minimize real problems and refuse support until a crisis hits. You dismiss consultant recommendations, ignore warning signs, and isolate from peer agencies who could share valuable insights.

The letter T stands for Trust Issues. The inner voice says "We cannot change." You believe transformation is impossible and stay stuck in old patterns. You accept repeat citations as inevitable and resist new compliance approaches.

Together, these five habits create a destructive cycle. You face the same citations, the same staffing struggles, and the same compliance gaps year after year.

But here's the good news: awareness is the first step to transformation. Once you recognize these patterns, you can choose to respond differently. 

Take a moment now to reflect: which of these patterns shows up most in your leadership? That awareness is the beginning of your I WILL transformation.
`;

export function ICantCycleTTS() {
  const { isDemoMode } = useDemo();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback(async () => {
    if (!("speechSynthesis" in window)) {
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

    try {
      await waitForVoices();
      window.speechSynthesis.cancel();

      const utterance = createNaturalUtterance(ICANT_CYCLE_NARRATION);
      utteranceRef.current = utterance;

      utterance.onstart = () => {
        setIsLoading(false);
        setIsPlaying(true);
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
        if (event.error !== "canceled") {
          toast.error("Failed to play audio guide");
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("TTS error:", error);
      setIsLoading(false);
      toast.error("Failed to initialize audio");
    }
  }, [isPlaying, isPaused]);

  const stop = useCallback(() => {
    stopSpeaking();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  if (!isDemoMode) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-4"
    >
      <Card className="bg-gradient-to-r from-destructive/10 to-rose-500/10 border-destructive/30">
        <CardContent className="py-3 sm:py-4">
          <div className="flex flex-col gap-2 sm:gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0">
                  <CircleOff className="h-4 w-4 sm:h-5 sm:w-5 text-destructive" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-foreground text-xs sm:text-sm truncate">I CAN'T Cycle Guide</p>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-destructive/50 text-destructive flex-shrink-0">
                      <FlaskConical className="h-2.5 w-2.5 mr-1" />
                      Demo
                    </Badge>
                  </div>
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                    Understand the patterns holding you back
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                {isPlaying && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={stop}
                    className="h-7 w-7 sm:h-8 sm:w-8 p-0"
                  >
                    <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Button>
                )}
                <Button
                  onClick={speak}
                  disabled={isLoading}
                  size="sm"
                  className="gap-1.5 sm:gap-2 h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm bg-destructive hover:bg-destructive/90 text-white"
                >
                  {isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                  ) : isPlaying ? (
                    isPaused ? (
                      <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    ) : (
                      <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    )
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-pulse" />
                  )}
                  <span className="hidden sm:inline">
                    {isLoading ? "Loading..." : isPlaying ? (isPaused ? "Resume" : "Pause") : "Listen"}
                  </span>
                </Button>
              </div>
            </div>

            <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full justify-between text-xs text-muted-foreground hover:text-foreground h-7">
                  {isExpanded ? "Hide transcript" : "Show transcript"}
                  {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-2 p-3 bg-background/50 rounded-lg text-xs sm:text-sm text-muted-foreground whitespace-pre-line max-h-60 overflow-y-auto"
                    >
                      {ICANT_CYCLE_NARRATION.trim()}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
