import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, HelpCircle, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const INSTRUCTIONS_TEXT = `
You're almost done! This page has two quick questions to help us personalize your recommendations.

First, tell us if you've worked with a compliance consultant or coach before. Click Yes if you have experience, or No if this would be your first time.

Second, select your investment range. This helps us understand what level of support would best fit your needs. Choose the tier that matches your budget for compliance improvements.

Finally, enter your email address to receive a copy of your snapshot results and a PDF report. This is optional, but we highly recommend it so you have your results for future reference.

When you're ready, click View My Results to see your complete SCALE assessment with personalized recommendations.
`;

export function QualifyingTTSInstructions() {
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

    // Wait for voices to load
    await waitForVoices();

    // Create natural-sounding utterance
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
      toast.error("Failed to play instructions. Please try again.");
    };

    window.speechSynthesis.speak(utterance);
  }, [isPlaying, isPaused]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <Card className="bg-primary/5 border-primary/20 mb-6">
      <CardContent className="py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <HelpCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">2 Quick Questions + Email</p>
              <p className="text-xs text-muted-foreground">
                Click to select your answers, then view your personalized results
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
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="destructive"
                      size="icon"
                      className="h-8 w-8"
                      onClick={stop}
                    >
                      <VolumeX className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Stop</p>
                  </TooltipContent>
                </Tooltip>
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={speak}
                className="gap-2"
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
              <div className="mt-4 pt-4 border-t border-primary/10">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-sm text-foreground">How to Complete This Page</p>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => setIsExpanded(false)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Close</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="text-sm text-muted-foreground space-y-3">
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Two quick questions:</p>
                    <ul className="space-y-1 ml-4 list-disc">
                      <li><strong>Consulting Experience</strong> — Click Yes or No</li>
                      <li><strong>Investment Range</strong> — Select the tier that fits your budget</li>
                    </ul>
                  </div>
                  <p>
                    <strong className="text-foreground">Enter your email</strong> to receive your results and a PDF report (recommended but optional).
                  </p>
                  <p>
                    When ready, click <strong className="text-accent">"View My Results"</strong> to see your complete assessment.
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
