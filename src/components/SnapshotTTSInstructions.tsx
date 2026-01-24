import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, HelpCircle, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const INSTRUCTIONS_TEXT = `
Welcome to the Compliance Snapshot Assessment. This streamlined 18-question survey takes just 5 to 7 minutes to complete.

You'll evaluate your agency across five SCALE domains: Structure, Compliance, Accountability, Leadership, and Excellence. Each domain has 4 focused questions.

Here's how to answer:

For each question, click on the response that best describes your current situation:

Yes means this area is fully in place and documented.

Unsure means you're working on it or it's inconsistent.

No means this area needs attention or isn't implemented.

Simply click the button to record your answer. You can change your response anytime by clicking a different option. Your progress saves automatically.

Answer honestly. This assessment identifies areas for improvement. When finished, click Calculate My Snapshot to see your results.

Let's get started!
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
              <p className="font-medium text-foreground text-sm">18 Questions • 5-7 Minutes</p>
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
                    This streamlined <strong className="text-foreground">18-question</strong> assessment (4 per domain) evaluates your compliance across five SCALE domains: 
                    <strong className="text-foreground"> Structure, Compliance, Accountability, Leadership, and Excellence</strong>.
                  </p>
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">For each question, click one of these responses:</p>
                    <ul className="space-y-1 ml-4">
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[hsl(var(--traffic-green))]"></span>
                        <strong>Yes</strong> — Fully in place and documented
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[hsl(var(--traffic-yellow))]"></span>
                        <strong>Unsure</strong> — In progress or inconsistent
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[hsl(var(--traffic-red))]"></span>
                        <strong>No</strong> — Needs attention
                      </li>
                    </ul>
                  </div>
                  <p>
                    <strong className="text-foreground">Estimated time: 5-7 minutes.</strong> Your progress saves automatically. Complete all sections, then click 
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
