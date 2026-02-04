import { useState, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle2, 
  ArrowRight, 
  RotateCcw, 
  FlaskConical, 
  Home, 
  Volume2, 
  VolumeX, 
  Pause, 
  Play, 
  Loader2,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { toast } from "sonner";

interface DemoCompletionCardProps {
  title: string;
  description: string;
  exploredItems: string[];
  ttsScript: string;
  onEndDemo: () => void;
  onRetake: () => void;
  onTakeReal: () => void;
  takeRealLabel?: string;
  retakeLabel?: string;
  endDemoLabel?: string;
  featureName: string;
}

export function DemoCompletionCard({
  title,
  description,
  exploredItems,
  ttsScript,
  onEndDemo,
  onRetake,
  onTakeReal,
  takeRealLabel = "Take Real Assessment",
  retakeLabel = "Review Demo Again",
  endDemoLabel = "End Demo",
  featureName,
}: DemoCompletionCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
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

    const utterance = createNaturalUtterance(ttsScript);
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

    utterance.onerror = () => {
      setIsLoading(false);
      setIsPlaying(false);
      setIsPaused(false);
      toast.error("Failed to play instructions");
    };

    window.speechSynthesis.speak(utterance);
  }, [isPlaying, isPaused, ttsScript]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex items-center justify-center"
    >
      <Card className="w-full max-w-2xl border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 shadow-xl">
        <CardHeader className="text-center pb-2 px-4 sm:px-6">
          <div className="flex justify-center mb-3 sm:mb-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-amber-600" />
            </div>
          </div>
          <div className="flex justify-center mb-2">
            <Badge className="bg-amber-500 text-white text-[10px] sm:text-xs px-2 sm:px-2.5">
              <FlaskConical className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-1" />
              Demo Mode
            </Badge>
          </div>
          <CardTitle className="text-lg sm:text-2xl font-display text-amber-800 dark:text-amber-200">
            {title}
          </CardTitle>
          <CardDescription className="text-amber-700 dark:text-amber-300 text-xs sm:text-sm">
            {description}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 pb-6">
          {/* TTS Audio Guide */}
          <div className="p-3 rounded-lg bg-amber-100/50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span className="text-sm font-medium text-amber-800 dark:text-amber-200">
                  Audio Guide
                </span>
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
                    className="gap-2 border-amber-500/50 hover:bg-amber-500/10"
                  >
                    <Volume2 className="h-4 w-4" />
                    Listen
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* What was explored */}
          <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-amber-800 dark:text-amber-200">
                <p className="font-medium mb-2">What you explored in this demo:</p>
                <ul className="list-disc list-inside space-y-1 text-amber-700 dark:text-amber-300">
                  {exploredItems.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 sm:gap-3">
            <Button 
              onClick={onTakeReal}
              className="w-full gap-2 bg-gradient-to-r from-primary to-emerald-600 hover:from-primary/90 hover:to-emerald-600/90 shadow-lg text-xs sm:text-sm h-9 sm:h-10"
            >
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="truncate">{takeRealLabel}</span>
            </Button>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <Button 
                variant="outline"
                onClick={onRetake}
                className="gap-1 sm:gap-2 border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-600 dark:text-amber-300 dark:hover:bg-amber-900/30 text-[10px] sm:text-sm h-8 sm:h-10 px-2 sm:px-4"
              >
                <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate">{retakeLabel}</span>
              </Button>
              <Button 
                variant="outline"
                onClick={onEndDemo}
                className="gap-1 sm:gap-2 border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-600 dark:text-amber-300 dark:hover:bg-amber-900/30 text-[10px] sm:text-sm h-8 sm:h-10 px-2 sm:px-4"
              >
                <FlaskConical className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate">{endDemoLabel}</span>
              </Button>
            </div>
            <Button asChild variant="ghost" className="gap-2 text-muted-foreground text-xs sm:text-sm h-8 sm:h-10">
              <Link to="/command-center">
                <Home className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Go to Command Center</span>
                <span className="sm:hidden">Command Center</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
