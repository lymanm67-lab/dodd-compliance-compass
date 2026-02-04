import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Pause, Play, Loader2, Lightbulb, ChevronDown, ChevronUp, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const SCENARIOS_NARRATION = `
Welcome to the Transformation Scenarios guide. These real-world examples show the I CAN'T to I WILL framework in action—helping you recognize stuck patterns and discover proven paths forward.

Each scenario follows a consistent structure. First, we explore the I CAN'T pattern: the limiting thought, the behavior it creates, and the consequences you face. Then we show the I WILL transformation: the new thought, the actionable steps, and the positive outcomes you can achieve.

Let's walk through how agency leaders use these scenarios.

The Dreaded Survey scenario helps leaders who feel anxious about audits. Instead of procrastinating on documentation and hoping surveyors don't notice gaps, successful leaders prepare systematically with monthly mock audits and living audit binders. Surveys become routine status checks, not crises.

The Staffing Shortage scenario addresses the common belief that nobody wants to work in this field. Rather than hiring anyone available and accepting high turnover, effective leaders build mentorship programs, offer meaningful training, and create workplaces where people want to stay and grow.

The Repeat Citation scenario tackles the frustration of getting cited for the same issues year after year. Instead of writing plans of correction that sound good but change nothing, transformed leaders use five-why analysis to find root causes and fix systems, not just symptoms.

The Budget Squeeze scenario challenges the idea that you can't afford compliance investments. Smart leaders calculate the true cost of citations and realize that non-compliance costs far more than prevention. They find free DODD resources and prioritize high-impact improvements.

The Training Backlog scenario helps leaders overwhelmed by training requirements. Rather than letting certifications lapse and doing last-minute cramming, proactive leaders build training into their rhythm with calendars, automated reminders, and celebration of completions.

Use the category filters above to focus on your biggest challenge area: surveys and audits, staffing and culture, compliance systems, financial concerns, or training. Click any scenario card to expand the full transformation guide.

Remember: every successful agency leader once faced these same challenges. The difference is choosing I WILL over I CAN'T.
`;

export function MindsetScenariosTTS() {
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

      const utterance = createNaturalUtterance(SCENARIOS_NARRATION);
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

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="mb-6"
    >
      <Card className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/30">
        <CardContent className="py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <p className="font-medium text-foreground text-xs sm:text-sm truncate">
                      <span className="hidden sm:inline">Transformation Scenarios Guide</span>
                      <span className="sm:hidden">Scenarios Guide</span>
                    </p>
                    {isDemoMode && (
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500/50 text-amber-600 flex-shrink-0">
                        <FlaskConical className="h-2.5 w-2.5 sm:mr-1" />
                        <span className="hidden sm:inline">Demo</span>
                      </Badge>
                    )}
                  </div>
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                    <span className="hidden sm:inline">Learn how to use real-world examples for transformation</span>
                    <span className="sm:hidden">Real-world transformation examples</span>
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
                  className="gap-1.5 sm:gap-2 bg-amber-600 hover:bg-amber-700 text-white h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm"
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
                <Button variant="ghost" size="sm" className="w-full justify-between text-xs text-muted-foreground hover:text-foreground">
                  {isExpanded ? "Hide guide text" : "Show guide text"}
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
                      className="mt-2 p-3 bg-background/50 rounded-lg text-sm text-muted-foreground whitespace-pre-line max-h-60 overflow-y-auto"
                    >
                      {SCENARIOS_NARRATION.trim()}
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
