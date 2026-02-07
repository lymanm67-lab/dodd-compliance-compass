import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Volume2, VolumeX, Pause, Play, Loader2, HelpCircle, ChevronDown } from "lucide-react";
import { Building2, Shield, Users, Crown, Star } from "lucide-react";
import { toast } from "sonner";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";

const SCALE_FRAMEWORK_TEXT = `
The SCALE Framework is a comprehensive compliance assessment model designed specifically for Ohio DODD and HCBS providers.

S stands for Structure: Policies, procedures, and documentation that form your operational foundation.

C stands for Compliance: Adherence to Ohio DODD rules, certifications, and reporting requirements.

A stands for Accountability: Training records, performance tracking, and supervision documentation.

L stands for Leadership: Succession planning, leadership training, and organizational vision.

E stands for Excellence: Quality of care metrics, individual outcomes, and continuous improvement.

How it works: Answer questions in each domain using a traffic-light system. Green means strong, yellow means needs attention, and red means critical. Your responses generate a personalized compliance snapshot with actionable recommendations.
`;

export function ScaleFrameworkTTS() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    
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

    const utterance = createNaturalUtterance(SCALE_FRAMEWORK_TEXT.trim());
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
      toast.error("Failed to play audio. Please try again.");
    };

    window.speechSynthesis.speak(utterance);
  }, [isPlaying, isPaused]);

  const stop = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded} className="mb-6">
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-primary/5 transition-colors rounded-t-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <HelpCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">What is the SCALE Framework?</CardTitle>
                  <CardDescription>Learn about the 5 domains of compliance</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* TTS Controls */}
                {isLoading ? (
                  <Button variant="ghost" disabled size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()}>
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </Button>
                ) : isPlaying ? (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={speak}
                    >
                      {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={stop}
                    >
                      <VolumeX className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={speak}
                    title="Listen to explanation"
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                )}
                <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0 pb-6">
            <p className="text-sm text-muted-foreground mb-4">
              The SCALE Framework is a comprehensive compliance assessment model designed specifically for Ohio DODD and HCBS providers. Each letter represents a critical domain of agency operations:
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Building2 className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">S — Structure</p>
                  <p className="text-sm text-muted-foreground">Policies, procedures, and documentation that form your operational foundation.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">C — Compliance</p>
                  <p className="text-sm text-muted-foreground">Adherence to Ohio DODD rules, certifications, and reporting requirements.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">A — Accountability</p>
                  <p className="text-sm text-muted-foreground">Training records, performance tracking, and supervision documentation.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Crown className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">L — Leadership</p>
                  <p className="text-sm text-muted-foreground">Succession planning, leadership training, and organizational vision.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Star className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">E — Excellence</p>
                  <p className="text-sm text-muted-foreground">Quality of care metrics, individual outcomes, and continuous improvement.</p>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4 p-3 bg-accent/10 rounded-lg border border-accent/20">
              <strong>How it works:</strong> Answer questions in each domain using a traffic-light system (Green = Strong, Yellow = Needs Attention, Red = Critical). Your responses generate a personalized compliance snapshot with actionable recommendations.
            </p>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
