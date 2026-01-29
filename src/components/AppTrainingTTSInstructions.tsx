import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, GraduationCap, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";

const INSTRUCTIONS_TEXT = `
Welcome to the App Training Demo! This page helps you learn how to use all the features of the FDC Compliance Hub with realistic sample data.

Here's what you can explore:

First, the I WILL Commitment Tracker. This tool helps you transform limiting beliefs into actionable goals using the I WILL framework. Set specific commitments with deadlines and track your progress.

Second, the Compliance Calendar. This centralizes all your important dates including site reviews, certification renewals, fire drills, and training deadlines. Color-coded indicators show what needs urgent attention.

Third, Accountability Partners. Share your commitments with trusted colleagues who can provide support and encouragement on your leadership journey.

Fourth, the Certification Tracker. Monitor all staff credentials and get alerts when renewals are approaching so no one falls out of compliance.

Fifth, the Idea Evaluator. Score new program concepts against DODD requirements before investing time and resources.

And finally, the Document Vault. Securely store all your compliance records, organized by category for easy retrieval during surveys.

Toggle Demo Mode on to see each feature loaded with sample data. You can also start the Guided Tour for a step-by-step walkthrough of all major features. Click any feature card to explore it in detail!
`;

const AUTOPLAY_KEY = "app_training_tts_autoplay_done";

interface AppTrainingTTSInstructionsProps {
  autoPlay?: boolean;
}

export function AppTrainingTTSInstructions({ autoPlay = false }: AppTrainingTTSInstructionsProps) {
  const { isDemoMode } = useDemo();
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

    const utterance = createNaturalUtterance(INSTRUCTIONS_TEXT.trim());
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
    if (autoPlay && isDemoMode) {
      const hasAutoPlayed = sessionStorage.getItem(AUTOPLAY_KEY);
      if (!hasAutoPlayed) {
        sessionStorage.setItem(AUTOPLAY_KEY, "true");
        const timer = setTimeout(() => {
          speak();
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [autoPlay, isDemoMode, speak]);

  if (!isDemoMode) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    >
      <Card className="bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/50">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center flex-shrink-0">
                <GraduationCap className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">App Training Overview</p>
                <p className="text-xs text-muted-foreground">
                  Listen to learn about all the features you can explore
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
                  className="gap-2 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                >
                  <Volume2 className="h-4 w-4" />
                  Listen
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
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
                <div className="mt-4 pt-4 border-t border-emerald-200 dark:border-emerald-800/50">
                  <div className="flex justify-between items-start mb-3">
                    <p className="font-medium text-sm text-foreground">Features You Can Explore</p>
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
                    <ul className="space-y-2 ml-4 list-disc">
                      <li><strong className="text-foreground">I WILL Commitment Tracker</strong> — Transform limiting beliefs into actionable goals with deadlines</li>
                      <li><strong className="text-foreground">Compliance Calendar</strong> — Track site reviews, certifications, drills, and deadlines</li>
                      <li><strong className="text-foreground">Accountability Partners</strong> — Share commitments with colleagues for support</li>
                      <li><strong className="text-foreground">Certification Tracker</strong> — Monitor staff credentials and renewal alerts</li>
                      <li><strong className="text-foreground">Idea Evaluator</strong> — Score new programs against DODD requirements</li>
                      <li><strong className="text-foreground">Document Vault</strong> — Securely store compliance records by category</li>
                    </ul>
                    <p className="pt-2">
                      <strong className="text-emerald-600 dark:text-emerald-400">Tip:</strong> Click any feature card to explore it with sample data!
                    </p>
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
