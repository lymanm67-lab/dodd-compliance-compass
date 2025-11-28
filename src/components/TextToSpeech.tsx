import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Volume2, VolumeX, Pause, Play, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TextToSpeechProps {
  text: string;
  className?: string;
  variant?: "icon" | "button";
  label?: string;
}

export function TextToSpeech({ text, className, variant = "icon", label = "Listen" }: TextToSpeechProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback(() => {
    if (!text.trim()) {
      toast({
        title: "No text to read",
        description: "There is no content available to read aloud.",
        variant: "destructive",
      });
      return;
    }

    // Check if speech synthesis is supported
    if (!window.speechSynthesis) {
      toast({
        title: "Not Supported",
        description: "Text-to-speech is not supported in your browser.",
        variant: "destructive",
      });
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

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;

    // Get available voices
    const voices = window.speechSynthesis.getVoices();
    // Prefer a natural-sounding English voice
    const preferredVoice = voices.find(
      (voice) => voice.lang.startsWith("en") && voice.name.includes("Google")
    ) || voices.find((voice) => voice.lang.startsWith("en")) || voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.rate = 0.95;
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
      toast({
        title: "Playback Error",
        description: "Failed to read the text. Please try again.",
        variant: "destructive",
      });
    };

    window.speechSynthesis.speak(utterance);
  }, [text, isPlaying, isPaused]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  if (variant === "button") {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {isLoading ? (
          <Button variant="outline" disabled className="gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading...
          </Button>
        ) : isPlaying ? (
          <>
            <Button
              variant="outline"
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
              onClick={stop}
            >
              <VolumeX className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <Button
            variant="outline"
            onClick={speak}
            className="gap-2"
          >
            <Volume2 className="h-4 w-4" />
            {label}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={isPlaying ? stop : speak}
      className={cn("h-8 w-8", className)}
      title={isPlaying ? "Stop reading" : "Read aloud"}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isPlaying ? (
        <VolumeX className="h-4 w-4 text-destructive" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
    </Button>
  );
}
