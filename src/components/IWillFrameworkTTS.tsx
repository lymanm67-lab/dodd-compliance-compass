import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Pause, Play, Loader2, Target, ChevronDown, ChevronUp, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const IWILL_FRAMEWORK_NARRATION = `
The I WILL™ Framework is your roadmap from stuck to unstoppable. In this framework, every action moves you closer to your goals. You lead with intention, grow through learning, and leverage your strengths for lasting compliance success.

Let's explore each letter of I WILL™:

The letter I stands for Intention. "I choose my direction." Instead of reacting to problems, you proactively set compliance goals and take ownership of outcomes. You create a compliance roadmap, set review-readiness milestones, and lead with clear purpose. When you operate with intention, your team knows where you're headed.

The letter W stands for Worthiness. "We are allowed to grow." This is the belief that your agency deserves excellence and can achieve it. You invest in staff development because your team is worth it. You pursue best practices beyond minimum requirements. Worthiness means recognizing that growth isn't just possible—it's your right.

The second letter I stands for Integrity. "Actions align with beliefs." This is about walking the talk. Your compliance culture matches your stated values. You follow the same standards you expect from staff. Your documentation is transparent. When integrity is present, trust flows naturally through your organization.

The letter L stands for Learning. "Open to feedback." Leaders in the I WILL™ framework stay curious. You embrace new perspectives and pursue continuous improvement. Audit findings become growth opportunities rather than threats. Peer feedback is welcomed, not avoided. Learning leaders build learning cultures.

The final letter L stands for Leverage. "Using strengths wisely." You maximize your resources, relationships, and systems for focused impact. You build strong relationships with your SSA. You use technology for efficiency. You partner strategically with consultants and peer agencies. Leverage means doing more with what you have.

When you operate from the I WILL™ framework, everything changes. Your staff sees a leader who is intentional, values growth, acts with integrity, embraces learning, and leverages every resource.

The transformation from I CAN'T™ to I WILL™ doesn't happen overnight, but it starts with a single commitment. What is one thing you WILL do differently starting today?

Use the I WILL™ Tracker below to make your first commitment and begin your transformation journey.
`;

export function IWillFrameworkTTS() {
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

      const utterance = createNaturalUtterance(IWILL_FRAMEWORK_NARRATION);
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
      <Card className="bg-gradient-to-r from-[hsl(var(--traffic-green))]/10 to-emerald-500/10 border-[hsl(var(--traffic-green))]/30">
        <CardContent className="py-3 sm:py-4">
          <div className="flex flex-col gap-2 sm:gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center flex-shrink-0">
                  <Target className="h-4 w-4 sm:h-5 sm:w-5 text-[hsl(var(--traffic-green))]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-foreground text-xs sm:text-sm truncate">I WILL™ Framework Guide</p>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-[hsl(var(--traffic-green))]/50 text-[hsl(var(--traffic-green))] flex-shrink-0">
                      <FlaskConical className="h-2.5 w-2.5 mr-1" />
                      Demo
                    </Badge>
                  </div>
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                    Your roadmap to transformation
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
                  className="gap-1.5 sm:gap-2 h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm bg-[hsl(var(--traffic-green))] hover:bg-[hsl(var(--traffic-green))]/90 text-white"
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
                      {IWILL_FRAMEWORK_NARRATION.trim()}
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
