import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, HelpCircle, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const INSTRUCTIONS_TEXT = `
Welcome to the Compliance Snapshot Assessment. This tool will help you evaluate your agency's compliance across five key areas using the SCALE framework: Structure, Compliance, Accountability, Leadership, and Excellence.

Here's how to complete the survey:

For each question, you will see three response options displayed as buttons. Click on the response that best describes your current situation:

Green, labeled "In place and documented", means this area is fully implemented and you have documentation to prove it.

Yellow, labeled "In progress or inconsistent", means you're working on it but it's not complete or consistent yet.

Red, labeled "Not in place or unsure", means this area needs attention or you're not sure about the status.

Simply click on the response button to record your answer. You can change your answer at any time by clicking a different option. Your progress is automatically saved, so you can leave and come back later.

Answer all questions honestly. This assessment is for your benefit to identify areas for improvement. When you've completed all sections, click "Calculate My Snapshot" to see your results.

Good luck with your assessment!
`;

export function SnapshotTTSInstructions() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback(() => {
    // Check if speech synthesis is supported
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }

    // If already playing, toggle pause/resume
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

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(INSTRUCTIONS_TEXT.trim());
    utteranceRef.current = utterance;

    // Wait for voices to load
    const setVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (voice) => voice.lang.startsWith("en") && voice.name.includes("Google")
      ) || voices.find((voice) => voice.lang.startsWith("en")) || voices[0];

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
    };

    // Set voice immediately if available, otherwise wait
    if (window.speechSynthesis.getVoices().length > 0) {
      setVoice();
    } else {
      window.speechSynthesis.onvoiceschanged = setVoice;
    }

    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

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

  return (
    <Card className="bg-primary/5 border-primary/20 mb-6">
      <CardContent className="py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <HelpCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">Need help getting started?</p>
              <p className="text-xs text-muted-foreground">
                Listen to audio instructions or read how to complete the survey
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
                className="gap-2"
              >
                <Volume2 className="h-4 w-4" />
                Listen to Instructions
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
                  <p className="font-medium text-sm text-foreground">How to Complete This Survey</p>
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
                  <p>
                    This assessment evaluates your compliance across five SCALE domains: 
                    <strong className="text-foreground"> Structure, Compliance, Accountability, Leadership, and Excellence</strong>.
                  </p>
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">For each question, click one of these responses:</p>
                    <ul className="space-y-1 ml-4">
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[hsl(var(--traffic-green))]"></span>
                        <strong>In place and documented</strong> — Fully implemented with proof
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[hsl(var(--traffic-yellow))]"></span>
                        <strong>In progress or inconsistent</strong> — Working on it but not complete
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[hsl(var(--traffic-red))]"></span>
                        <strong>Not in place or unsure</strong> — Needs attention
                      </li>
                    </ul>
                  </div>
                  <p>
                    Your progress saves automatically. Complete all sections, then click 
                    <strong className="text-accent"> "Calculate My Snapshot"</strong> to see your results.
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
