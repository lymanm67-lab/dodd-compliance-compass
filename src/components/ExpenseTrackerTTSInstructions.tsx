import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, Receipt, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const INSTRUCTIONS_TEXT = `
Welcome to the AI Expense Tracker! This tool helps HCBS providers manage agency finances with intelligent categorization and tax-ready reporting.

Here's what you can do:

First, Manual Entry. Add expenses quickly by entering the vendor name, amount, and date. The system automatically suggests categories based on common provider expenses like vehicle maintenance, office supplies, and staff training.

Second, AI Receipt Scanning. Available on Growth and Professional plans, this feature uses advanced OCR to extract vendor, amount, and date from photos of receipts. Simply upload or snap a photo, and the AI does the rest.

Third, Smart Categorization. Expenses are automatically sorted into provider-specific categories based on 23 Ohio HCBS agency templates. Categories include vehicle and transportation, staff training, office supplies, medical supplies, food and nutrition, and more.

Fourth, Financial Reports. View profit and loss summaries, cash flow analysis, and expense breakdowns by category. Professional plan users can export data to CSV for accounting software.

Fifth, Tax Deduction Tracking. Each category is flagged as tax deductible or not, helping you maximize deductions at tax time. Look for the green tax badge on deductible expenses.

Pro tip: Snap photos of receipts immediately after purchases. The AI works best with clear, well-lit images. Store receipts digitally to be audit-ready.

For questions about specific deductions, consult with your accountant or tax professional.
`;

interface ExpenseTrackerTTSInstructionsProps {
  autoPlay?: boolean;
}

export function ExpenseTrackerTTSInstructions({ autoPlay = false }: ExpenseTrackerTTSInstructionsProps) {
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

      const utterance = createNaturalUtterance(INSTRUCTIONS_TEXT);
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
    if (autoPlay && isDemoMode && !hasAutoPlayed && !isPlaying) {
      const timer = setTimeout(() => {
        setHasAutoPlayed(true);
        speak();
      }, 1000);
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
      <Card className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-500/30">
        <CardContent className="py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <Receipt className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">Expense Tracker Audio Guide</p>
                  <p className="text-xs text-muted-foreground">
                    Learn about expense tracking and tax deductions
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
                  className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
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
                    <Volume2 className="h-4 w-4" />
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
                      className="mt-2 p-3 bg-background/50 rounded-lg text-sm text-muted-foreground whitespace-pre-line"
                    >
                      {INSTRUCTIONS_TEXT.trim()}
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
