import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, Settings2, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const INSTRUCTIONS_TEXT = `
Welcome to the Billing API Connection setup. This page helps you connect your billing system to clearinghouses and MCO provider portals for automated claims submission.

Here's how to get started:

First, use the Quick Links section at the top to visit provider portals directly. You'll need to register and obtain API credentials from each service before connecting here.

Next, select a service from the dropdown menu. You can choose from popular clearinghouses like Availity, Office Ally, Change Healthcare, or Trizetto. You can also connect directly to Ohio MCO portals including Buckeye Health Plan, CareSource, Molina Healthcare, and UnitedHealthcare Community Plan.

For each connection, enter your API credentials in the form fields. These typically include your Provider ID, username, and API key or password. Keep these credentials secure.

If your clearinghouse or MCO isn't listed, select "Add Custom API Manually" at the bottom of the dropdown. This lets you configure any API endpoint with flexible authentication options including API key, basic auth, or OAuth.

After entering your credentials, click "Test Connection" to verify everything works. Then click "Save Connection" to store it securely.

Once connected, you can enable auto-sync to automatically check claim status, and auto-submit to send claims directly from this dashboard. Your connected services will appear in the "Active Connections" section below.
`;

export function BillingAPITTSInstructions() {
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
    <Card className="bg-primary/5 border-primary/20">
      <CardContent className="py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Settings2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">API Connection Setup Guide</p>
              <p className="text-xs text-muted-foreground">
                Learn how to connect clearinghouses and MCO portals for automated billing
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
                <div className="flex justify-between items-start mb-3">
                  <p className="font-medium text-sm text-foreground">How to Connect Your Billing APIs</p>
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
                <div className="text-sm text-muted-foreground space-y-4">
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Step 1: Get Your API Credentials</p>
                    <p>
                      Visit the provider portal links above to register and obtain your API credentials. 
                      You'll typically need a Provider ID, username, and API key or password.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Step 2: Select a Service</p>
                    <p>
                      Choose from popular clearinghouses (Availity, Office Ally, Change Healthcare) 
                      or Ohio MCO portals (Buckeye, CareSource, Molina, UHC).
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Step 3: Enter Credentials & Connect</p>
                    <ul className="space-y-1 ml-4 list-disc">
                      <li>Fill in the required credential fields</li>
                      <li>Click <strong className="text-foreground">"Test Connection"</strong> to verify</li>
                      <li>Click <strong className="text-foreground">"Save Connection"</strong> to store</li>
                    </ul>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Custom API Option</p>
                    <p>
                      If your service isn't listed, select <strong className="text-foreground">"Add Custom API Manually"</strong> to 
                      configure any endpoint with API key, basic auth, or OAuth authentication.
                    </p>
                  </div>
                  
                  <div className="p-3 bg-accent/50 rounded-lg">
                    <p className="text-xs">
                      <strong className="text-foreground">💡 Tip:</strong> Enable <em>Auto-Sync</em> to automatically check claim status, 
                      and <em>Auto-Submit</em> to send claims directly from this dashboard.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
