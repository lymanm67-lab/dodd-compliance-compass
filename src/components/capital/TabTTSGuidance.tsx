import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Volume2, VolumeX, Pause, Play, ChevronDown, AlertTriangle, Headphones } from "lucide-react";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { toast } from "sonner";
import type { TabTTSConfig } from "@/data/capitalTabTTSScripts";

function TTSButton({ text, label }: { text: string; label?: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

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
      const utterance = createNaturalUtterance(text);
      utterance.onend = () => { setIsPlaying(false); setIsPaused(false); };
      utterance.onerror = () => { setIsPlaying(false); setIsPaused(false); };
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      toast.error("Speech synthesis not available");
    }
  };

  const handleStop = () => {
    stopSpeaking();
    setIsPlaying(false);
    setIsPaused(false);
  };

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="sm" onClick={handlePlay} className="h-8 gap-1.5 px-2">
        {isPlaying ? (
          isPaused ? <Play className="h-3.5 w-3.5 text-cyan-500" /> : <Pause className="h-3.5 w-3.5 text-cyan-500" />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-muted-foreground" />
        )}
        {label && <span className="text-xs">{label}</span>}
      </Button>
      {isPlaying && (
        <Button variant="ghost" size="sm" onClick={handleStop} className="h-8 w-8 p-0">
          <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      )}
    </div>
  );
}

interface TabTTSGuidanceProps {
  config: TabTTSConfig;
  accentColor?: string;
}

export function TabTTSGuidance({ config, accentColor = "cyan" }: TabTTSGuidanceProps) {
  const [expanded, setExpanded] = useState(false);
  const [openPitfalls, setOpenPitfalls] = useState<Record<string, boolean>>({});

  const togglePitfall = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenPitfalls((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Collapsible open={expanded} onOpenChange={setExpanded}>
      <Card className={`border-${accentColor}-500/20 bg-${accentColor}-500/5`}>
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-3 cursor-pointer hover:bg-accent/30 transition-colors rounded-t-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Headphones className={`h-4 w-4 text-${accentColor}-400`} />
                <CardTitle className="text-sm">Audio Guide & Scenarios</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <TTSButton text={config.overview} label="Overview" />
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`} />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-4 pt-0">
            {/* Overview text */}
            <p className="text-xs text-muted-foreground leading-relaxed">
              {config.overview}
            </p>

            {/* Scenarios */}
            <div className="grid gap-3">
              {config.scenarios.map((scenario) => {
                const pitfallOpen = openPitfalls[scenario.id] ?? false;

                return (
                  <div key={scenario.id} className="rounded-lg border border-border/50 bg-background/50 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium">{scenario.title}</h4>
                      <TTSButton text={scenario.narration} label="Listen" />
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {scenario.narration}
                    </p>

                    {/* Steps */}
                    <div className="rounded-md bg-muted/40 p-3">
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Steps</p>
                      <ol className="space-y-1 text-xs text-muted-foreground list-decimal list-inside">
                        {scenario.steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    {/* Pitfall */}
                    {scenario.pitfall && (
                      <Collapsible open={pitfallOpen}>
                        <CollapsibleTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full justify-between border-amber-500/30 text-amber-500 hover:bg-amber-500/10 text-xs h-8"
                            onClick={(e) => togglePitfall(scenario.id, e)}
                          >
                            <span className="flex items-center gap-1.5">
                              <AlertTriangle className="h-3 w-3" />
                              Pitfall: {scenario.pitfall.title}
                            </span>
                            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${pitfallOpen ? "rotate-180" : ""}`} />
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="mt-2">
                          <div className="rounded-md border border-amber-500/20 bg-amber-500/5 p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-medium text-amber-400">{scenario.pitfall.title}</p>
                              <TTSButton text={scenario.pitfall.narration} />
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {scenario.pitfall.narration}
                            </p>
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
