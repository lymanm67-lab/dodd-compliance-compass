import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, Phone, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const TWILIO_WALKTHROUGH_TEXT = `
Let me walk you through setting up your Twilio integration step by step.

First, what is Twilio? Twilio is a cloud communications platform that lets you send S-M-S text messages and make automated phone calls. It's what powers the S-M-S and voice call touchpoints in your outreach sequences. You only pay for what you use, and costs are very low, about 8 tenths of a cent per S-M-S and about 1.4 cents per minute for voice calls.

Step 1: Create a Twilio Account. Go to twilio dot com slash try dash twilio to sign up. You'll get a free trial with $15.50 in credit, which is enough to test hundreds of S-M-S messages and dozens of calls. No credit card required for the trial.

Step 2: Get a Twilio Phone Number. In your Twilio Console, navigate to Phone Numbers, then Manage, then Buy a Number. Choose a number with both S-M-S and Voice capabilities. This costs about $1.15 per month. This is the number your leads will see when they receive texts and calls from your outreach sequences.

Step 3: Find Your Credentials. From your Twilio Console Dashboard at console dot twilio dot com, you need three things. First, your Account S-I-D, which starts with the letters A-C. Second, your Auth Token, which is a secret key. Click the eye icon to reveal it. And third, your Twilio phone number in E dot 164 format, which looks like plus 1 followed by 10 digits.

Step 4: Store Your Credentials Securely. This is important. Enter your Account S-I-D, Auth Token, and Twilio Phone Number in the secure credential form below. Your credentials are encrypted and stored as secure environment variables on our backend. They are never stored in plain text, never visible in your browser, and never logged anywhere. Only the backend outreach functions can access them to send messages on your behalf.

Step 5: Test the Integration. After saving your credentials, go to the Leads tab and try sending a quick S-M-S to your own phone number. If it works, you're all set! Your automated outreach sequences can now use all three channels: email, S-M-S, and phone calls.

Pro tip: Start with the free trial to test everything, then upgrade your Twilio account when you're ready to go live. The trial has a restriction where you can only send to verified numbers, so add your own number first for testing. Once upgraded, you can reach any phone number.
`;

export function TwilioIntegrationTTS() {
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

      const utterance = createNaturalUtterance(TWILIO_WALKTHROUGH_TEXT);
      utteranceRef.current = utterance;

      utterance.onstart = () => { setIsLoading(false); setIsPlaying(true); };
      utterance.onend = () => { setIsPlaying(false); setIsPaused(false); };
      utterance.onerror = (event) => {
        setIsLoading(false); setIsPlaying(false); setIsPaused(false);
        if (event.error !== "canceled") toast.error("Failed to play audio guide");
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      setIsLoading(false);
      toast.error("Failed to initialize audio");
    }
  }, [isPlaying, isPaused]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  useEffect(() => { return () => { window.speechSynthesis.cancel(); }; }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 border-orange-500/30">
        <CardContent className="py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                  <Phone className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">Twilio Integration Walkthrough</p>
                  <p className="text-xs text-muted-foreground">
                    Step-by-step audio guide for SMS &amp; voice setup
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isPlaying && (
                  <Button variant="ghost" size="sm" onClick={stop} className="h-8 w-8 p-0">
                    <VolumeX className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  onClick={speak}
                  disabled={isLoading}
                  size="sm"
                  className="gap-2 bg-orange-600 hover:bg-orange-700 text-white"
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
                  {isExpanded ? "Hide walkthrough text" : "Show walkthrough text"}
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
                      {TWILIO_WALKTHROUGH_TEXT.trim()}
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
