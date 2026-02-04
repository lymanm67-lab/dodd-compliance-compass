import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Volume2, Pause, Square, Loader2, ChevronDown, FlaskConical } from "lucide-react";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";

const TTS_CONTENT = `Welcome to the I WILL Commitment Builder! This tool helps you transform intentions into actionable commitments using our proven framework.

The I WILL framework has five key steps:

Step one is INTENT. Ask yourself: What specific outcome do I want to achieve? Be clear and concrete about your goal.

Step two is WHY. Why does this matter to you and your team? Connecting to your deeper purpose strengthens your commitment.

Step three is IMPLEMENT. What specific actions will you take? Break down your commitment into concrete steps.

Step four is LEARN. What resources or support do you need? Identify training, mentors, or tools that will help you succeed.

Step five is LAUNCH. When will you start? Set a date and define your first action to build momentum.

You can also set a target date and reminder frequency to stay on track. Your commitments will appear in your active list where you can track progress from 25 to 100 percent.

Need help brainstorming? Click the Ask FLO button next to any field to get AI-powered suggestions tailored to your agency's needs.`;

export function IWillCommitmentTTS() {
  const { isDemoMode } = useDemo();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const speak = async () => {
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
      const utterance = createNaturalUtterance(TTS_CONTENT);
      
      utterance.onstart = () => {
        setIsLoading(false);
        setIsPlaying(true);
      };

      utterance.onend = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };

      utterance.onerror = () => {
        setIsLoading(false);
        setIsPlaying(false);
        setIsPaused(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      setIsLoading(false);
    }
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  return (
    <div className="mb-4 p-3 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-lg">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <Volume2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-medium text-emerald-700 dark:text-emerald-400 truncate">
              <span className="hidden sm:inline">Commitment Builder Guide</span>
              <span className="sm:hidden">Guide</span>
            </h4>
            <p className="text-xs text-muted-foreground truncate hidden sm:block">
              Learn how to use the I WILL framework
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {isDemoMode && (
            <Badge variant="outline" className="border-amber-500/50 text-amber-600 bg-amber-500/10 text-xs">
              <FlaskConical className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">Demo</span>
            </Badge>
          )}
          
          <Button
            onClick={speak}
            size="sm"
            variant={isPlaying ? "secondary" : "default"}
            className={cn(
              "gap-1.5 h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm",
              !isPlaying && "bg-emerald-600 hover:bg-emerald-700"
            )}
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isPlaying ? (
              isPaused ? <Volume2 className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {isLoading ? "Loading..." : isPlaying ? (isPaused ? "Resume" : "Pause") : "Listen"}
            </span>
          </Button>

          {isPlaying && (
            <Button
              onClick={stop}
              size="sm"
              variant="outline"
              className="h-7 sm:h-8 px-2"
            >
              <Square className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      <Collapsible open={showTranscript} onOpenChange={setShowTranscript}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="w-full mt-2 h-6 text-xs text-muted-foreground hover:text-foreground"
          >
            <ChevronDown className={cn("h-3 w-3 mr-1 transition-transform", showTranscript && "rotate-180")} />
            {showTranscript ? "Hide" : "Show"} Transcript
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="mt-2 p-3 bg-background/50 rounded-md text-xs text-muted-foreground max-h-40 overflow-y-auto">
            {TTS_CONTENT.split('\n\n').map((paragraph, idx) => (
              <p key={idx} className="mb-2 last:mb-0">{paragraph}</p>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
