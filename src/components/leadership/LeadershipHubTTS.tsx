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

const LEADERSHIP_NARRATION = `
Welcome to the Leadership Hub. This is your command center for mindset transformation and self-care as a DODD agency leader.

Leading a developmental disabilities agency is demanding work. You're responsible for compliance, staff wellbeing, and most importantly, the individuals you serve. This hub gives you tools to lead with clarity, compassion, and confidence.

Let's explore the Quick Reset tools first. These are evidence-based techniques you can use in under two minutes to regain focus and calm.

Deep Breaths is a simple 4-7-8 breathing technique. Inhale for 4 counts, hold for 7, exhale for 8. This activates your parasympathetic nervous system and reduces stress hormones immediately.

Gratitude helps shift your perspective. Take 60 seconds to name three things you're grateful for today. Research shows gratitude practices improve leadership effectiveness and team morale.

Stretch provides quick desk stretches for neck, shoulders, and back. Physical tension creates mental tension. A two-minute stretch break can reset your entire afternoon.

Affirmation offers positive self-statements for agency leaders. Replace "I'm overwhelmed" with "I'm equipped to handle this." Your self-talk shapes your leadership presence.

Moving to the Mindset tab, you'll find the I WILL framework. This transforms limiting beliefs like "I can't find good staff" into empowering commitments like "I will create a workplace culture that attracts dedicated caregivers."

The Self-Care tab contains your Leader Self-Care Toolkit covering Physical Wellness, Mental Clarity, Emotional Balance, and Healthy Boundaries. Remember: your well-being directly impacts the 20, 50, or 100 people who depend on your leadership.

Use the transformation progress tracker to measure your journey from "I CAN'T" thinking to "I WILL" action. Each completed commitment builds momentum toward becoming the leader your agency needs.
`;

interface LeadershipHubTTSProps {
  autoPlay?: boolean;
}

export function LeadershipHubTTS({ autoPlay = false }: LeadershipHubTTSProps) {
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

      const utterance = createNaturalUtterance(LEADERSHIP_NARRATION);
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
      <Card className="bg-gradient-to-r from-pink-500/10 to-purple-500/10 border-pink-500/30">
        <CardContent className="py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-500/20 flex items-center justify-center flex-shrink-0">
                  <Heart className="h-5 w-5 text-pink-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground text-sm">Leadership Hub Audio Guide</p>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-pink-500/50 text-pink-600">
                      <FlaskConical className="h-2.5 w-2.5 mr-1" />
                      Demo
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Learn about mindset transformation & self-care tools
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
                  className={`gap-2 bg-pink-600 hover:bg-pink-700 text-white`}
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
                      {LEADERSHIP_NARRATION.trim()}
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
