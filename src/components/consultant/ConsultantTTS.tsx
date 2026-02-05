import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Pause, Play } from "lucide-react";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { consultantTTSScripts } from "@/data/consultantDemoData";
import { toast } from "sonner";

type TTSSection = keyof typeof consultantTTSScripts;

export function ConsultantTTS({ section }: { section: TTSSection }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const handlePlay = async () => {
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

    try {
      stopSpeaking();
      await waitForVoices();
      const text = consultantTTSScripts[section];
      const utterance = createNaturalUtterance(text);
      utteranceRef.current = utterance;

      utterance.onend = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };
      utterance.onerror = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };

      setIsPlaying(true);
      setIsPaused(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      toast.error("Speech synthesis not available in this browser");
    }
  };

  const handleStop = () => {
    stopSpeaking();
    setIsPlaying(false);
    setIsPaused(false);
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={handlePlay}
        className="h-8 w-8 p-0"
        title={isPlaying ? (isPaused ? "Resume" : "Pause") : "Listen"}
      >
        {isPlaying ? (
          isPaused ? <Play className="h-4 w-4 text-cyan-600" /> : <Pause className="h-4 w-4 text-cyan-600" />
        ) : (
          <Volume2 className="h-4 w-4 text-muted-foreground hover:text-cyan-600" />
        )}
      </Button>
      {isPlaying && (
        <Button variant="ghost" size="sm" onClick={handleStop} className="h-8 w-8 p-0" title="Stop">
          <VolumeX className="h-4 w-4 text-muted-foreground" />
        </Button>
      )}
    </div>
  );
}
