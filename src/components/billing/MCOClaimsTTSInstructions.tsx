import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, FileCheck, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const INSTRUCTIONS_TEXT = `
Welcome to the 837P Claim File Generation guide. This tool creates ANSI X12 837P electronic claim files for submission to Ohio MCOs.

Here's how the 837P generation process works:

First, make sure your claims are in "Draft" status. These are claims that have been entered but not yet submitted. You'll see a count of ready claims at the top of this section.

To generate an 837P file, simply click the "Generate & Download 837P File" button. The system will automatically create a properly formatted ANSI X12 837P file containing all your draft claims.

The 837P file format is the healthcare industry standard for professional claim submission. It includes all required segments: ISA and GS headers for interchange control, ST and BHT headers for transaction identification, CLM segments for each claim, DTP segments for service dates, and SV1 segments for service line details.

Once downloaded, you can submit this file through your clearinghouse connection like Availity or Office Ally, or upload directly to MCO portals. Supported Ohio MCOs include CareSource, Molina, UnitedHealthcare, Aetna Better Health, Buckeye Health Plan, and AmeriHealth Caritas.

After successful generation, claims are automatically marked as "Submitted" with today's date. Track payment status in the Dashboard tab.

For denied claims, use the Denial Tracking tab to analyze patterns and the Appeal Workflow tab to generate and submit appeals.
`;

export function MCOClaimsTTSInstructions() {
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
      toast.error("Failed to play instructions. Please try again.");
    };

    window.speechSynthesis.speak(utterance);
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

  return (
    <Card className="bg-primary/5 border-primary/20 mb-6">
      <CardContent className="py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <FileCheck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">837P Claim File Generation Guide</p>
              <p className="text-xs text-muted-foreground">
                Learn how to generate and submit electronic claims to Ohio MCOs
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
                  <p className="font-medium text-sm text-foreground">How to Generate 837P Claims</p>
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
                    <p className="font-medium text-foreground">Step 1: Prepare Draft Claims</p>
                    <p>
                      Ensure claims are in "Draft" status in the Claims tab. 
                      These are claims entered but not yet submitted electronically.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Step 2: Generate 837P File</p>
                    <p>
                      Click <strong className="text-foreground">"Generate & Download 837P File"</strong> to create 
                      an ANSI X12 837P formatted file with all draft claims.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Step 3: Submit to MCO</p>
                    <ul className="space-y-1 ml-4 list-disc">
                      <li>Upload via clearinghouse (Availity, Office Ally, Change Healthcare)</li>
                      <li>Or submit directly to MCO portals</li>
                      <li>Claims auto-marked as "Submitted" after generation</li>
                    </ul>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Supported Ohio MCOs</p>
                    <div className="flex flex-wrap gap-2">
                      {["CareSource", "Molina", "UnitedHealthcare", "Aetna", "Buckeye", "AmeriHealth"].map(mco => (
                        <span key={mco} className="px-2 py-1 bg-muted rounded text-xs font-medium">
                          {mco}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-accent/50 rounded-lg">
                    <p className="text-xs">
                      <strong className="text-foreground">💡 Tip:</strong> Use the <em>Denial Tracking</em> tab 
                      to analyze rejection patterns and <em>Appeal Workflow</em> to generate appeal letters.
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
