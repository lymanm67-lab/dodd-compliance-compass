import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, Gift, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const INSTRUCTIONS_TEXT = `
Welcome to the FocusOS Affiliate Program! This tool helps you earn recurring commissions by referring other I-D-D and HCBS providers to the platform.

Here's how the program works:

Step 1: Enroll. Click the "Join Affiliate Program" button to create your account. You'll be redirected to Stripe to set up your payout details, including your bank account and identity verification. This is a one-time setup.

Step 2: Share Your Link. After enrollment, you'll receive a unique referral link. Share this link with colleagues, peer agencies, consultants, and anyone in the I-D-D provider community. When someone clicks your link and visits FocusOS, their visit is tracked automatically.

Step 3: They Subscribe. When a referred user signs up and subscribes to any FocusOS plan, the system records the referral and begins tracking commissions.

Step 4: You Earn. You receive 20 percent of each referred subscriber's payment, every billing cycle, for up to 12 months. That means if someone subscribes to a plan at $99 per month, you earn $19.80 per month for a full year.

Key details to know:

Commissions are paid automatically through Stripe. No invoicing is needed on your end.

The minimum payout threshold is $50. Your earnings accumulate until they reach this amount, then Stripe sends the funds to your bank account.

You can track all your referrals, active subscribers, total earnings, and pending payouts right here on the Affiliate Dashboard.

Use the Stripe Payout Dashboard button to view detailed transaction history and manage your bank details.

Pro tip: Share your referral link in provider networking groups, training events, and professional associations. Providers who see FocusOS in action through a trusted referral are much more likely to subscribe.

For questions about the affiliate program, contact support or visit the Help section.
`;

interface AffiliateTTSInstructionsProps {
  autoPlay?: boolean;
}

export function AffiliateTTSInstructions({ autoPlay = false }: AffiliateTTSInstructionsProps) {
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
                  <Gift className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">Affiliate Program Audio Guide</p>
                  <p className="text-xs text-muted-foreground">
                    Learn how to earn commissions by referring providers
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
