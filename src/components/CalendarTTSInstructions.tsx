import { useState, useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, Pause, Play, Square, ChevronDown, ChevronUp, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";

const CALENDAR_INSTRUCTIONS_TEXT = `
Welcome to the Compliance Calendar. This is your central hub for tracking all regulatory deadlines, certifications, reviews, and I WILL commitments.

Here's how it works:

The calendar displays events sorted by urgency. You'll see color-coded indicators: Red means overdue or due within 3 days and requires immediate action. Yellow means due within 7 days and needs your attention soon. Green means you have more time, but don't forget about it.

At the top, you'll see four summary cards showing: Urgent items due within 7 days, All upcoming events, Your active I WILL commitment targets, and Completed items.

The Urgent Deadlines section highlights anything that needs immediate attention. You can collapse this section to focus on other areas.

The Upcoming Events section shows all your deadlines, reviews, certifications, and I WILL targets in chronological order. Each event shows its type with an icon, the title, date, and how many days until it's due.

To add a new event, click the Add Event button. You can set the event type, date, and how many days before you want to be reminded.

I WILL commitments with target dates automatically appear here with a purple indicator, showing your progress percentage.

Pro tip: Review this calendar at the start of each week to stay ahead of compliance deadlines.
`;

interface CalendarTTSInstructionsProps {
  autoPlay?: boolean;
}

export function CalendarTTSInstructions({ autoPlay = false }: CalendarTTSInstructionsProps) {
  const { isDemoMode } = useDemo();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);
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

    const utterance = createNaturalUtterance(CALENDAR_INSTRUCTIONS_TEXT.trim());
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
      if (!autoPlay) {
        toast.error("Failed to play instructions. Please try again.");
      }
    };

    window.speechSynthesis.speak(utterance);
  }, [isPlaying, isPaused, autoPlay]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (autoPlay && isDemoMode && !hasAutoPlayed) {
      setHasAutoPlayed(true);
      const timer = setTimeout(() => {
        speak();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [autoPlay, isDemoMode, hasAutoPlayed, speak]);

  if (!isDemoMode) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="mb-6"
    >
      <Card className="bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/50">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center flex-shrink-0">
                <Calendar className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">Compliance Calendar Guide</p>
                <p className="text-xs text-muted-foreground">
                  Listen to learn how to track deadlines and events
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="gap-1.5 text-xs"
              >
                {isExpanded ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    Hide Guide
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    Read Guide
                  </>
                )}
              </Button>
              
              {isPlaying && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={stop}
                  className="gap-1.5 text-xs"
                >
                  <Square className="h-3.5 w-3.5" />
                  Stop
                </Button>
              )}
              
              <Button
                variant={isPlaying ? "secondary" : "default"}
                size="sm"
                onClick={speak}
                disabled={isLoading}
                className="gap-1.5 text-xs"
              >
                {isLoading ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 animate-pulse" />
                    Loading...
                  </>
                ) : isPlaying && !isPaused ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause
                  </>
                ) : isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Resume
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    Listen
                  </>
                )}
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
                <div className="mt-4 pt-4 border-t border-emerald-200 dark:border-emerald-800/50">
                  <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
                    {CALENDAR_INSTRUCTIONS_TEXT.trim().split('\n\n').map((paragraph, index) => (
                      <p key={index} className="mb-2 last:mb-0 text-sm leading-relaxed">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}
