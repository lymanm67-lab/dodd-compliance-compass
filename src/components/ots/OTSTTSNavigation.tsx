import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Pause, Play } from "lucide-react";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { otsTTSScripts } from "@/data/otsDemoData";
import { toast } from "sonner";

type TTSSection = keyof typeof otsTTSScripts;

const SECTION_LABELS: Record<TTSSection, string> = {
  overview: "Overview",
  scenarios: "Scenarios",
  pitfalls: "Pitfalls",
  tools: "Tools",
};

export function OTSTTSNavigation({ activeTab }: { activeTab?: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSection, setCurrentSection] = useState<TTSSection | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const handlePlay = async (section: TTSSection) => {
    // If playing same section, toggle pause
    if (isPlaying && currentSection === section && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }
    if (isPaused && currentSection === section) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    try {
      stopSpeaking();
      await waitForVoices();
      const text = otsTTSScripts[section];
      const utterance = createNaturalUtterance(text);
      utteranceRef.current = utterance;

      utterance.onend = () => {
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentSection(null);
      };
      utterance.onerror = () => {
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentSection(null);
      };

      setIsPlaying(true);
      setIsPaused(false);
      setCurrentSection(section);
      window.speechSynthesis.speak(utterance);
    } catch {
      toast.error("Speech synthesis not available in this browser");
    }
  };

  const handleStop = () => {
    stopSpeaking();
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentSection(null);
  };

  // Determine which section to highlight based on activeTab
  const suggestedSection: TTSSection = 
    activeTab === "guide" ? "overview" :
    activeTab === "individuals" || activeTab === "reports" ? "tools" :
    "overview";

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {(Object.keys(otsTTSScripts) as TTSSection[]).map((section) => {
        const isActive = currentSection === section;
        return (
          <Button
            key={section}
            variant={isActive ? "default" : "ghost"}
            size="sm"
            onClick={() => handlePlay(section)}
            className="h-7 text-xs gap-1"
          >
            {isActive ? (
              isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />
            ) : (
              <Volume2 className="h-3 w-3" />
            )}
            {SECTION_LABELS[section]}
          </Button>
        );
      })}
      {isPlaying && (
        <Button variant="ghost" size="sm" onClick={handleStop} className="h-7 text-xs gap-1">
          <VolumeX className="h-3 w-3" /> Stop
        </Button>
      )}
    </div>
  );
}
