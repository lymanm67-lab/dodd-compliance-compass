import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, Compass, X, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { useDemo } from "@/contexts/DemoContext";
import { clearDemoData } from "@/lib/demoDataSeeder";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const INSTRUCTIONS_TEXT = `
Welcome to the Compliance Compass Demo! This app helps Ohio DODD provider agencies stay audit-ready.

Here's what you can explore:

First, try the Compliance Snapshot. It's a free 5-minute assessment that scores your agency across 5 key areas: Structure, Compliance, Accountability, Leadership, and Excellence.

Second, check out the Site Prep Checklist. It walks you through everything you need before a DODD site visit.

Third, explore the 90-Day Game Plan. This tool creates a prioritized action plan based on your assessment results.

You'll also find the Compliance Calendar for tracking deadlines, Training Resources for staff development, and Provider Type guides for different agency models.

Look for the green Demo Mode banner at the top of the screen. You can use the Tour button to get a guided walkthrough, or explore on your own.

Click "Start Free Snapshot" below to begin your compliance assessment!
`;

// Session storage key to track if autoplay has occurred this session
const AUTOPLAY_KEY = "demo_tts_autoplay_done";

interface HomeTTSInstructionsProps {
  autoPlay?: boolean;
}

export function HomeTTSInstructions({ autoPlay = false }: HomeTTSInstructionsProps) {
  const { isDemoMode } = useDemo();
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
      if (!autoPlay) {
        toast.error("Failed to play instructions. Please try again.");
      }
    };

    window.speechSynthesis.speak(utterance);
  }, [isPlaying, isPaused, autoPlay]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  const handleClearAllData = useCallback(() => {
    // Clear demo data
    clearDemoData();
    
    // Clear additional localStorage items
    const additionalKeys = [
      "auditBinderProgress",
      "roadmapProgress",
      "demo_tts_autoplay_done",
    ];
    additionalKeys.forEach(key => localStorage.removeItem(key));
    
    // Clear sessionStorage
    sessionStorage.clear();
    
    toast.success("All saved data has been cleared");
    
    // Reload to reset all state
    setTimeout(() => {
      window.location.reload();
    }, 500);
  }, []);

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Auto-play on mount if enabled and in demo mode (once per session)
  useEffect(() => {
    if (autoPlay && isDemoMode) {
      const hasAutoPlayed = sessionStorage.getItem(AUTOPLAY_KEY);
      if (!hasAutoPlayed) {
        sessionStorage.setItem(AUTOPLAY_KEY, "true");
        // Small delay to let page render first
        const timer = setTimeout(() => {
          speak();
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [autoPlay, isDemoMode, speak]);

  // Render clear data card when NOT in demo mode
  if (!isDemoMode) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="container px-4 mt-6"
      >
        <Card className="bg-muted/30 border-border">
          <CardContent className="py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <Trash2 className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">Data Management</p>
                  <p className="text-xs text-muted-foreground">
                    Clear all saved progress and cached data to start fresh
                  </p>
                </div>
              </div>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Trash2 className="h-4 w-4" />
                    Clear All Data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear All Saved Data?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will remove all your saved progress including:
                      <ul className="list-disc ml-4 mt-2 space-y-1">
                        <li>Compliance Snapshot results</li>
                        <li>Site Prep checklist progress</li>
                        <li>Game Plan progress</li>
                        <li>Training status</li>
                        <li>All cached preferences</li>
                      </ul>
                      <p className="mt-2 font-medium">This action cannot be undone.</p>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearAllData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Clear All Data
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // Render TTS instructions when in demo mode
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="container px-4 mt-6"
    >
      <Card className="bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/50">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center flex-shrink-0">
                <Compass className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">Welcome to the Demo!</p>
                <p className="text-xs text-muted-foreground">
                  Listen to a quick overview or read what you can explore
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
                  className="gap-2 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                >
                  <Volume2 className="h-4 w-4" />
                  Listen
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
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
                <div className="mt-4 pt-4 border-t border-emerald-200 dark:border-emerald-800/50">
                  <div className="flex justify-between items-start mb-3">
                    <p className="font-medium text-sm text-foreground">What You Can Explore</p>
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
                    <ul className="space-y-2 ml-4 list-disc">
                      <li><strong className="text-foreground">Compliance Snapshot</strong> — Free 5-minute assessment across 5 key areas (SCALE framework)</li>
                      <li><strong className="text-foreground">Site Prep Checklist</strong> — Everything needed before a DODD site visit</li>
                      <li><strong className="text-foreground">90-Day Game Plan</strong> — Prioritized action plan based on your results</li>
                      <li><strong className="text-foreground">Compliance Calendar</strong> — Track important deadlines and events</li>
                      <li><strong className="text-foreground">Training Resources</strong> — Staff development materials</li>
                      <li><strong className="text-foreground">Provider Types</strong> — Guides for Group Homes, ICFs, AFLs, and more</li>
                    </ul>
                    <p className="pt-2">
                      <strong className="text-emerald-600 dark:text-emerald-400">Tip:</strong> Use the Tour button in the green banner above for a guided walkthrough!
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}
