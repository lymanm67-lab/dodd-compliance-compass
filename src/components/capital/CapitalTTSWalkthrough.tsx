import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Volume2, VolumeX, Pause, Play, ChevronDown, AlertTriangle,
  CreditCard, Shield, TrendingUp, Hospital, Clock, Activity, ShieldAlert
} from "lucide-react";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { capitalOverviewScript, capitalScenarios } from "@/data/capitalTTSScripts";
import { toast } from "sonner";

const iconMap: Record<string, React.ElementType> = {
  CreditCard, Shield, TrendingUp, Hospital, Clock, Activity, ShieldAlert,
};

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

export function CapitalTTSWalkthrough() {
  const [openPitfalls, setOpenPitfalls] = useState<Record<string, boolean>>({});

  const togglePitfall = (id: string) => {
    setOpenPitfalls((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Overview narration */}
      <Card className="border-cyan-500/30 bg-cyan-500/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg text-cyan-400">Platform Overview</CardTitle>
            <TTSButton text={capitalOverviewScript} label="Listen" />
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {capitalOverviewScript}
          </p>
        </CardContent>
      </Card>

      {/* Scenario walkthroughs */}
      <div className="grid gap-4">
        {capitalScenarios.map((scenario) => {
          const Icon = iconMap[scenario.icon] || CreditCard;
          const pitfallOpen = openPitfalls[scenario.id] ?? false;

          return (
            <Card key={scenario.id} className="border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                      <Icon className="h-4.5 w-4.5 text-foreground" />
                    </div>
                    <CardTitle className="text-base">{scenario.title}</CardTitle>
                  </div>
                  <TTSButton text={scenario.narration} label="Walkthrough" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {scenario.narration}
                </p>

                {/* Steps */}
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Steps</p>
                  <ol className="space-y-1.5 text-sm text-muted-foreground list-decimal list-inside">
                    {scenario.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                {/* Pitfall collapsible */}
                <Collapsible open={pitfallOpen} onOpenChange={() => togglePitfall(scenario.id)}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-between border-amber-500/30 text-amber-500 hover:bg-amber-500/10"
                    >
                      <span className="flex items-center gap-2">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Pitfall to Avoid: {scenario.pitfall.title}
                      </span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${pitfallOpen ? "rotate-180" : ""}`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-2">
                    <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-amber-400">{scenario.pitfall.title}</p>
                        <TTSButton text={scenario.pitfall.narration} label="Listen" />
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {scenario.pitfall.narration}
                      </p>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
