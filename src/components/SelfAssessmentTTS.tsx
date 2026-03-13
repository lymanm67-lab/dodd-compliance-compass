import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Pause, Play, Loader2, Heart, ChevronDown, ChevronUp, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const SELF_ASSESSMENT_NARRATION = `
This self-assessment helps you discover where I CAN'T™ thinking might be limiting your agency's potential.

Take a moment to honestly reflect on these five questions:

First, do you delay compliance tasks hoping they will work themselves out? This is the I CAN'T™ pattern of Inaction—waiting and seeing instead of leading with intention.

Second, do you focus more on what training costs than what non-compliance costs? This reflects the Cost Focus mindset—seeing expenses instead of investments in your team's growth.

Third, do you wait for DODD to tell you what to do instead of leading proactively? This is Authority Seeking—needing permission rather than taking ownership of your compliance direction.

Fourth, do you dismiss outside help even when patterns repeat? This shows the Not Needed belief—isolating yourself from consultants, peer agencies, or fresh perspectives that could break the cycle.

Fifth, do you believe your agency just cannot change? This is the deepest Trust Issue—accepting repeat citations as inevitable rather than seeing them as fixable.

Now let's transform each one with I WILL™ declarations:

I WILL™ set my compliance direction before review season—that's Intention.

I WILL™ invest in my team because we are worthy of excellence—that's Worthiness.

I WILL™ align my actions with our stated mission and values—that's Integrity.

I WILL™ stay open to feedback and new approaches—that's Learning.

I WILL™ leverage my strengths and resources strategically—that's Leverage.

If you answered yes to any of those first five questions, that's okay. Awareness is the first step. Use the I WILL™ Tracker below to commit to one transformation this week.
`;

export function SelfAssessmentTTS() {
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

      const utterance = createNaturalUtterance(SELF_ASSESSMENT_NARRATION);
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
      className="mb-4"
    >
      <Card className="bg-gradient-to-r from-rose-500/10 to-pink-500/10 border-rose-500/30">
        <CardContent className="py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                  <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-rose-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <p className="font-medium text-foreground text-xs sm:text-sm truncate">
                      <span className="hidden sm:inline">Self-Assessment Audio Guide</span>
                      <span className="sm:hidden">Self-Assessment Guide</span>
                    </p>
                    {isDemoMode && (
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-rose-500/50 text-rose-600 flex-shrink-0">
                        <FlaskConical className="h-2.5 w-2.5 sm:mr-1" />
                        <span className="hidden sm:inline">Demo</span>
                      </Badge>
                    )}
                  </div>
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                    <span className="hidden sm:inline">Discover where I CAN'T™ thinking shows up in your agency</span>
                    <span className="sm:hidden">Find your limiting patterns</span>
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
                  className="gap-1.5 sm:gap-2 bg-rose-600 hover:bg-rose-700 text-white h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm"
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
                      {SELF_ASSESSMENT_NARRATION.trim()}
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
