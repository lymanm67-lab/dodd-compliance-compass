import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Pause, Play, Loader2, Brain, ChevronDown, ChevronUp, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const FRAMEWORK_NARRATION = `
Welcome to the I CAN'T to I WILL Mindset Transformation Framework. This powerful leadership tool helps DODD agency leaders break free from stuck patterns and build a culture of compliance excellence.

Let's start with the I CAN'T cycle. This is the pattern that keeps you circling the same mountain year after year.

I stands for Inaction. The thought "I will wait and see." This shows up when you postpone policy updates, delay staff training, or wait until citations force action.

C stands for Cost Focus. The thought "It costs too much." You focus only on expenses rather than the cost of non-compliance—skipping training investments or avoiding system upgrades.

A stands for Authority Seeking. The thought "I need permission." You wait for DODD guidance on every issue instead of empowering supervisors to act.

N stands for Not Needed. The thought "We don't need help." You dismiss consultant recommendations, ignore warning signs, and isolate from peer agencies.

T stands for Trust Issues. The thought "We cannot change." You accept repeat citations as inevitable and resist new compliance approaches.

Together, these habits keep you facing the same challenges year after year.

Now let's transform to the I WILL framework. This is where every action moves you closer to your goals.

I stands for Intention. "I choose my direction." You proactively set compliance goals, create a roadmap, and lead with purpose.

W stands for Worthiness. "We are allowed to grow." You invest in staff development and pursue best practices beyond minimum requirements.

The second I stands for Integrity. "Actions align with beliefs." Your compliance culture matches your stated values with transparent documentation.

L stands for Learning. "Open to feedback." You welcome audit findings as growth opportunities and implement peer feedback.

The second L stands for Leverage. "Using strengths wisely." You build strong SSA relationships, use technology for efficiency, and partner strategically.

When you change your inner script from I CAN'T to I WILL, you change how you show up for your staff, your individuals, and your community.

Use the I WILL Tracker below to make your first commitment and begin your transformation journey.
`;

interface MindsetFrameworkTTSProps {
  autoPlay?: boolean;
}

export function MindsetFrameworkTTS({ autoPlay = false }: MindsetFrameworkTTSProps) {
  const { isDemoMode } = useDemo();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);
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

      const utterance = createNaturalUtterance(FRAMEWORK_NARRATION);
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

  useEffect(() => {
    if (autoPlay && isDemoMode && !hasAutoPlayed && !isPlaying) {
      const timer = setTimeout(() => {
        setHasAutoPlayed(true);
        speak();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [autoPlay, isDemoMode, hasAutoPlayed, isPlaying, speak]);

  if (!isDemoMode) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="mb-6"
    >
      <Card className="bg-gradient-to-r from-violet-500/10 to-purple-500/10 border-violet-500/30">
        <CardContent className="py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                  <Brain className="h-5 w-5 text-violet-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground text-sm">Mindset Framework Audio Guide</p>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-violet-500/50 text-violet-600">
                      <FlaskConical className="h-2.5 w-2.5 mr-1" />
                      Demo
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Learn the I CAN'T → I WILL transformation framework
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isPlaying && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={stop}
                    className="h-8 w-8 p-0"
                  >
                    <VolumeX className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  onClick={speak}
                  disabled={isLoading}
                  size="sm"
                  className={`gap-2 ${isPlaying ? "bg-violet-600 hover:bg-violet-700" : "bg-violet-600 hover:bg-violet-700"} text-white`}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isPlaying ? (
                    isPaused ? (
                      <Play className="h-4 w-4" />
                    ) : (
                      <Pause className="h-4 w-4" />
                    )
                  ) : (
                    <Volume2 className="h-4 w-4 animate-pulse" />
                  )}
                  {isLoading ? "Loading..." : isPlaying ? (isPaused ? "Resume" : "Pause") : "Listen"}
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
                      {FRAMEWORK_NARRATION.trim()}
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
