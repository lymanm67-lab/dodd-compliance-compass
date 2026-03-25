import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, Send, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const OVERVIEW_TEXT = `
Welcome to the Outreach Pipeline! This is your automated multi-channel lead engagement system designed to convert prospects into clients using a proven 7-touch sequence.

Here's how it works:

First, the Leads tab. This is where you manage all your prospects. You can add leads manually, import them from a CSV file, or they'll arrive automatically from your website forms and web scraping tools. Each lead gets an engagement score based on their interactions: email opens earn 5 points, clicks earn 15 points, S-M-S replies earn 20 points, and answered calls earn 25 points. Leads are classified from Cold to Red Hot based on their score.

Second, the Sequences tab. Create automated outreach sequences that run on autopilot. The default 7-touch aggressive sequence follows this pattern: Day 0 is an initial email, Day 1 is an S-M-S follow-up, Day 3 is an educational email, Day 5 is the first phone call, Day 7 is an S-M-S check-in, Day 10 is a final offer email, and Day 14 is the final call. Hot leads with a score of 60 or higher get follow-ups at 50 percent faster pacing.

Third, the Pipeline tab. Visualize your entire 7-touch sequence at a glance. See each touchpoint, its channel, and timing laid out in a clear timeline view.

Fourth, the Enrollments tab. Track which leads are enrolled in which sequences, their current step, status, and when the next touchpoint fires. This gives you full visibility into your outreach funnel.

Fifth, the Settings tab. Configure your Twilio integration for S-M-S and voice calls, preview your call scripts with text-to-speech, and manage your email integration with Resend.

Pro tip: Import your leads from a CSV with columns for email, phone, first name, last name, and company. Then create a sequence and enroll them all at once to launch automated outreach across email, S-M-S, and phone calls simultaneously.
`;

const WALKTHROUGH_TEXT = `
Let me walk you through the demo data you're seeing right now.

In the Leads tab, you'll see five sample prospects at different engagement levels. Sarah Mitchell from Sunrise Care Services is a Red Hot lead with an engagement score of 85, meaning she's opened emails, clicked links, and replied to S-M-S messages. Marcus Johnson from Ohio Valley I-D-D is a Hot lead at 62 points. On the other end, David Park from Lakeside Residential is still Cold at just 5 points.

In the Sequences tab, you'll find two pre-built sequences. The New Agency Outreach sequence uses the 7-touch aggressive pace for converting new provider leads. The Re-engagement Campaign is a 5-touch sequence designed to win back leads who went quiet.

Check the Pipeline tab to see the 7-touch sequence visualized as a timeline, showing exactly how email, S-M-S, and calls alternate to maximize engagement.

In the Enrollments tab, you can see Sarah and Marcus are actively enrolled and progressing through the sequence, while Jennifer completed her sequence, and David is just getting started.

The stats at the top give you the big picture: total leads, active sequences, active enrollments, and completed campaigns.

Try clicking on the different tabs to explore each section. In a live environment, you would connect your Twilio account in Settings to enable real S-M-S and voice calls.
`;

interface OutreachTTSInstructionsProps {
  autoPlay?: boolean;
}

export function OutreachTTSInstructions({ autoPlay = false }: OutreachTTSInstructionsProps) {
  const { isDemoMode } = useDemo();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);
  const [activeScript, setActiveScript] = useState<"overview" | "walkthrough">("overview");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const currentText = activeScript === "overview" ? OVERVIEW_TEXT : WALKTHROUGH_TEXT;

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

      const utterance = createNaturalUtterance(currentText);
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
  }, [isPlaying, isPaused, currentText]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  const switchScript = (script: "overview" | "walkthrough") => {
    if (isPlaying) stop();
    setActiveScript(script);
  };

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
      <Card className="bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border-violet-500/30">
        <CardContent className="py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                  <Send className="h-5 w-5 text-violet-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">Outreach Pipeline Audio Guide</p>
                  <p className="text-xs text-muted-foreground">
                    {activeScript === "overview" ? "Overview of all features" : "Walkthrough of demo data"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-md border border-border overflow-hidden">
                  <button
                    onClick={() => switchScript("overview")}
                    className={`px-2 py-1 text-xs transition-colors ${activeScript === "overview" ? "bg-violet-600 text-white" : "bg-muted text-muted-foreground hover:text-foreground"}`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => switchScript("walkthrough")}
                    className={`px-2 py-1 text-xs transition-colors ${activeScript === "walkthrough" ? "bg-violet-600 text-white" : "bg-muted text-muted-foreground hover:text-foreground"}`}
                  >
                    Walkthrough
                  </button>
                </div>
                {isPlaying && (
                  <Button variant="ghost" size="sm" onClick={stop} className="h-8 w-8 p-0">
                    <VolumeX className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  onClick={speak}
                  disabled={isLoading}
                  size="sm"
                  className="gap-2 bg-violet-600 hover:bg-violet-700 text-white"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isPlaying ? (
                    isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />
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
                      {currentText.trim()}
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
