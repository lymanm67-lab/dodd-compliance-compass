import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, HelpCircle, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";

const INSTRUCTIONS_TEXT = `
Welcome to your Slide Library in FocusOS. This is where you upload, organize, and manage custom slides for your presentations.

Here's how to use this page:

Uploading files. Click the Upload Files button to add PowerPoint files, PDFs, or images. You can upload multiple files at once. Supported formats include P-P-T-X, PDF, PNG, JPG, and WebP.

Viewing your slides. Click on any file card to open it in the built-in viewer. PowerPoint files open in an embedded Microsoft viewer with full slide navigation. PDFs display inline for immediate viewing. Images are shown at full resolution.

Managing your files. Each file card has action buttons for viewing, opening externally, editing the title, sharing a link, and deleting. On mobile devices, these actions appear below the file title.

Editing titles. Click the pencil icon to rename any file. Press Enter to save or Escape to cancel.

Sharing. Click the share icon to copy a direct link to your clipboard, making it easy to share files with your team.

Your uploaded files are stored securely and accessible only to you. Start by uploading your first presentation!
`;

export function SlideLibraryTTS() {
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

  return (
    <Card className="bg-primary/5 border-primary/20">
      <CardContent className="py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <HelpCircle className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-foreground text-sm">How to Use Your Slide Library</p>
              <p className="text-xs text-muted-foreground truncate">
                Listen to audio instructions or read the guide
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {isLoading ? (
              <Button variant="outline" disabled size="sm" className="gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </Button>
            ) : isPlaying ? (
              <>
                <Button variant="outline" size="sm" onClick={speak} className="gap-2">
                  {isPaused ? (
                    <><Play className="h-4 w-4" /> Resume</>
                  ) : (
                    <><Pause className="h-4 w-4" /> Pause</>
                  )}
                </Button>
                <Button variant="destructive" size="icon" className="h-8 w-8" onClick={stop}>
                  <VolumeX className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button variant="outline" size="sm" onClick={speak} className="gap-2">
                <Volume2 className="h-4 w-4" />
                Listen
              </Button>
            )}

            <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)}>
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
                  <p className="font-medium text-sm text-foreground">Getting Started</p>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsExpanded(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="text-sm text-muted-foreground space-y-3">
                  <p>
                    <strong className="text-foreground">Uploading:</strong> Click <strong>Upload Files</strong> to add PowerPoint (PPTX), PDF, or image files. Multiple files can be uploaded at once.
                  </p>
                  <p>
                    <strong className="text-foreground">Viewing:</strong> Click any file card to open it in the built-in viewer. PowerPoint files use the Microsoft embed viewer with full slide navigation.
                  </p>
                  <p>
                    <strong className="text-foreground">Managing:</strong> Use the action icons to view, open externally, rename, share a link, or delete files.
                  </p>
                  <p>
                    <strong className="text-foreground">Sharing:</strong> Click the share icon to copy a direct link to your clipboard.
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
