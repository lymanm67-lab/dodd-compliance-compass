import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, DollarSign, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const INSTRUCTIONS_TEXT = `
Welcome to Billing Management! This comprehensive tool helps Ohio HCBS providers manage claims, track MCO contracts, and reconcile remittances.

Here's what you can do:

First, the Dashboard. View your billing health at a glance with key metrics including total billed, pending amounts, denial rates, and clean claim percentages. The status cards show your performance compared to industry benchmarks.

Second, Claims Manager. Create, edit, and track individual claims. Each claim includes service codes, units, dates, and MCO assignment. Filter by status to focus on pending, submitted, or denied claims.

Third, MCO Contracts. Manage your contracts with Ohio Managed Care Organizations including CareSource, Molina, UnitedHealthcare, Aetna Better Health, Buckeye Health Plan, and AmeriHealth Caritas. Track contract dates, rates, and contact information.

Fourth, 837P Generation. Generate ANSI X12 837P electronic claim files for batch submission to clearinghouses or MCO portals. The system automatically formats claims with all required segments.

Fifth, Remittance Tracking. Record and reconcile payment remittances. Track check numbers, payment dates, and match payments to claims for accurate revenue tracking.

Sixth, Denial Management. Analyze denial patterns by code, MCO, and time period. Use insights to improve your clean claim rate and reduce write-offs.

Pro tip: Submit claims within 48 hours of service to maximize cash flow. Monitor your denial rate weekly and address patterns immediately.
`;

interface BillingTTSInstructionsProps {
  autoPlay?: boolean;
}

export function BillingTTSInstructions({ autoPlay = false }: BillingTTSInstructionsProps) {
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
      <Card className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border-blue-500/30">
        <CardContent className="py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <DollarSign className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">Billing Management Audio Guide</p>
                  <p className="text-xs text-muted-foreground">
                    Learn about claims, MCOs, and remittances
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
                  className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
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
