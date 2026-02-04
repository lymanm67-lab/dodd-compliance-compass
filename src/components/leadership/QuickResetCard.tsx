import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, CheckCircle2, AlertTriangle, Lightbulb, Volume2, VolumeX, Pause, Play, FlaskConical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { useDemo } from "@/contexts/DemoContext";
import { createNaturalUtterance, waitForVoices, stopSpeaking } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";

interface QuickResetData {
  label: string;
  icon: string;
  desc: string;
  ttsNarration: string;
  examples: string[];
  pitfalls: string[];
  scenario: {
    situation: string;
    application: string;
    outcome: string;
  };
}

const QUICK_RESETS_DATA: QuickResetData[] = [
  {
    label: "Deep Breaths",
    icon: "🌬️",
    desc: "5 slow breaths",
    ttsNarration: "Deep breathing is one of the fastest ways to calm your nervous system. Try the 4-7-8 technique: inhale for 4 seconds, hold for 7 seconds, and exhale for 8 seconds. This activates your parasympathetic nervous system, reducing stress hormones immediately. Common pitfalls include breathing too fast or doing shallow chest breathing. For best results, close your eyes and feel your feet grounded on the floor. Imagine a caregiver calls in sick 30 minutes before a shift. Before panicking, take 5 deep breaths. Your voice will be calm when you make calls, and you'll think clearly to find a solution.",
    examples: [
      "4-7-8 technique: Inhale 4 sec, hold 7 sec, exhale 8 sec",
      "Box breathing: 4 counts in, hold, out, hold",
      "Belly breathing: Hand on stomach, feel it rise and fall",
      "Pursed lip exhale: Slow release through pursed lips"
    ],
    pitfalls: [
      "Breathing too fast - defeats the calming purpose",
      "Shallow chest breathing instead of deep diaphragm breaths",
      "Holding breath too long causing dizziness",
      "Doing it while still looking at stressful emails"
    ],
    scenario: {
      situation: "A caregiver calls in sick 30 minutes before a shift, and you have no backup. You feel panic rising.",
      application: "Before making calls, pause for 5 deep breaths using the 4-7-8 technique. Close your eyes, feel your feet on the ground.",
      outcome: "Your voice is calm when you call other staff. You think clearly and remember a PRN worker who helped last month. Crisis averted with dignity."
    }
  },
  {
    label: "Stretch",
    icon: "🧘",
    desc: "Stand & stretch",
    ttsNarration: "Physical tension accumulates during stressful work. Standing and stretching releases that tension and improves blood flow to your brain. Try slow neck rolls in both directions, shoulder shrugs where you bring your shoulders to your ears and release, or a standing side stretch reaching overhead. Avoid bouncing or jerking movements that risk injury. Don't skip this because you feel too busy - you always have 2 minutes. Imagine you've been reviewing ISP documents for 3 hours with a headache starting. Stand up, do neck rolls and shoulder shrugs. Physical tension releases, your headache subsides, and you return with fresh eyes.",
    examples: [
      "Neck rolls: Slow circles both directions",
      "Shoulder shrugs: Up to ears, hold, release",
      "Standing side stretch: Reach overhead, lean gently",
      "Desk push-ups: Hands on desk, 5-10 reps"
    ],
    pitfalls: [
      "Bouncing or jerking movements risking injury",
      "Stretching cold muscles too aggressively",
      "Holding breath while stretching",
      "Skipping it because 'I don't have time' - you do"
    ],
    scenario: {
      situation: "You've been at your desk for 3 hours reviewing ISP documents. Your shoulders are up by your ears and you have a headache starting.",
      application: "Stand up, do 10 slow neck rolls, 5 shoulder shrugs, and reach to the ceiling. Take a brief walk to the window.",
      outcome: "Physical tension releases, headache subsides. You return to documents with fresh eyes and catch an error you missed before."
    }
  },
  {
    label: "Gratitude",
    icon: "✨",
    desc: "Name 3 good things",
    ttsNarration: "Gratitude shifts your brain from threat mode to appreciation mode. Name 3 specific good things - not generic statements, but specific moments. Maybe a client's smile when you arrived, a staff member who went above and beyond, or a compliment from a family member. Avoid forcing positivity when you need to process real feelings. Imagine you receive a complaint from a family member and feel defensive. Pause and name 3 things: this family trusts us, my team showed up today, I have skills to resolve this. You respond with empathy instead of defensiveness, and the family feels heard.",
    examples: [
      "A client's smile when you arrived today",
      "A staff member who went above and beyond",
      "A compliment from a family member",
      "Simply having a job that makes a difference"
    ],
    pitfalls: [
      "Being generic: 'I'm grateful for family' - be specific",
      "Forcing positivity when you need to process real feelings",
      "Comparing your gratitude to others' situations",
      "Rushing through it as a checkbox exercise"
    ],
    scenario: {
      situation: "You just received a complaint from a family member about a minor scheduling issue. You feel defensive and unappreciated.",
      application: "Before responding, pause and name 3 things: 'This family trusts us with their loved one. My team showed up today. I have the skills to resolve this.'",
      outcome: "You respond with empathy instead of defensiveness. The family feels heard, and you feel grounded in your purpose."
    }
  },
  {
    label: "Hydrate",
    icon: "💧",
    desc: "Drink water",
    ttsNarration: "Dehydration affects your mood, focus, and decision-making. Keep a refillable bottle at your desk and aim for 8 glasses daily. Set hourly reminders on your phone. Don't substitute coffee or soda - they don't hydrate the same way. Don't wait until you're thirsty because you're already dehydrated by then. Imagine it's 2 PM and you've had nothing but coffee since morning. You're irritable and can't focus on a budget report. Stop, drink a full glass slowly, set a timer for another in an hour. Within 20 minutes, your focus improves, irritability fades, and you complete the report with fewer errors.",
    examples: [
      "Keep a refillable bottle at your desk - aim for 8 glasses",
      "Set hourly reminders on your phone",
      "Drink a full glass before each meal",
      "Infuse with lemon or cucumber for variety"
    ],
    pitfalls: [
      "Substituting coffee or soda - they don't hydrate the same",
      "Waiting until you're thirsty - you're already dehydrated",
      "Drinking too much too fast before important meetings",
      "Forgetting entirely when busy (most common!)"
    ],
    scenario: {
      situation: "It's 2 PM and you realize you've had nothing but coffee since morning. You're irritable and can't focus on the budget report.",
      application: "Stop, fill your water bottle, and drink a full glass slowly. Set a timer for 1 hour to drink another.",
      outcome: "Within 20 minutes, your focus improves. The irritability fades. You complete the budget report with fewer errors."
    }
  }
];

// Demo data - pre-completed resets
const DEMO_COMPLETED_RESETS = ["Deep Breaths", "Gratitude"];

export function QuickResetCards() {
  const { isDemoMode } = useDemo();
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [completedResets, setCompletedResets] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentNarration, setCurrentNarration] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load demo data when demo mode is enabled
  useEffect(() => {
    if (isDemoMode) {
      setCompletedResets(DEMO_COMPLETED_RESETS);
      setExpandedCard("Stretch"); // Show one expanded for demo
    } else {
      // Reset when exiting demo mode
      if (completedResets.length === DEMO_COMPLETED_RESETS.length && 
          completedResets.every(r => DEMO_COMPLETED_RESETS.includes(r))) {
        setCompletedResets([]);
        setExpandedCard(null);
      }
    }
  }, [isDemoMode]);

  // TTS narration functions
  const speakNarration = useCallback(async (text: string, label: string) => {
    if (!window.speechSynthesis) return;
    
    stopSpeaking();
    await waitForVoices();
    
    const utterance = createNaturalUtterance(text);
    utteranceRef.current = utterance;
    setCurrentNarration(label);
    
    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };
    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentNarration(null);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentNarration(null);
    };
    
    window.speechSynthesis.speak(utterance);
  }, []);

  const toggleNarration = useCallback((reset: QuickResetData) => {
    if (currentNarration === reset.label) {
      if (isPlaying && !isPaused) {
        window.speechSynthesis.pause();
        setIsPaused(true);
      } else if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      }
    } else {
      speakNarration(reset.ttsNarration, reset.label);
    }
  }, [isPlaying, isPaused, currentNarration, speakNarration]);

  const stopNarration = useCallback(() => {
    stopSpeaking();
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentNarration(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleComplete = (label: string) => {
    if (!completedResets.includes(label)) {
      setCompletedResets([...completedResets, label]);
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#22c55e', '#3b82f6', '#a855f7'],
      });
    }
  };

  const toggleExpand = (label: string) => {
    setExpandedCard(expandedCard === label ? null : label);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">Quick Resets</h3>
          {isDemoMode && (
            <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30 gap-1">
              <FlaskConical className="h-3 w-3" />
              <span className="hidden sm:inline">Demo</span>
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {(isPlaying || isPaused) && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 gap-1"
              onClick={stopNarration}
              title="Stop narration"
            >
              <VolumeX className="h-3 w-3" />
              <span className="hidden sm:inline text-xs">Stop</span>
            </Button>
          )}
          {completedResets.length > 0 && (
            <Badge variant="secondary" className="bg-green-500/10 text-green-600">
              {completedResets.length}/4 completed
            </Badge>
          )}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {QUICK_RESETS_DATA.map((reset) => (
          <Card 
            key={reset.label} 
            className={cn(
              "transition-all",
              completedResets.includes(reset.label) 
                ? 'border-green-500/30 bg-green-500/5' 
                : 'hover:border-primary/30',
              isDemoMode && "border-gold/20"
            )}
          >
            <Collapsible open={expandedCard === reset.label} onOpenChange={() => toggleExpand(reset.label)}>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{reset.icon}</span>
                      <div>
                        <CardTitle className="text-base flex items-center gap-2">
                          {reset.label}
                          {completedResets.includes(reset.label) && (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          )}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">{reset.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {/* TTS Button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                          "h-7 w-7",
                          currentNarration === reset.label && isPlaying && !isPaused && "animate-pulse text-primary"
                        )}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleNarration(reset);
                        }}
                        title={currentNarration === reset.label && isPlaying ? "Pause" : "Listen to guidance"}
                      >
                        {currentNarration === reset.label && isPlaying && !isPaused ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : currentNarration === reset.label && isPaused ? (
                          <Play className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </Button>
                      {expandedCard === reset.label ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              
              <AnimatePresence>
                <CollapsibleContent>
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <CardContent className="pt-0 space-y-4">
                      {/* Examples */}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Lightbulb className="h-4 w-4 text-amber-500" />
                          <span className="text-sm font-medium">Examples</span>
                        </div>
                        <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                          {reset.examples.map((example, idx) => (
                            <li key={idx} className="list-disc">{example}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Pitfalls */}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                          <span className="text-sm font-medium">Common Pitfalls</span>
                        </div>
                        <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                          {reset.pitfalls.map((pitfall, idx) => (
                            <li key={idx} className="list-disc">{pitfall}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Scenario */}
                      <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                        <span className="text-sm font-medium">📋 Real-World Scenario</span>
                        <div className="text-sm space-y-2">
                          <p><span className="font-medium text-red-500">Situation:</span> {reset.scenario.situation}</p>
                          <p><span className="font-medium text-blue-500">Application:</span> {reset.scenario.application}</p>
                          <p><span className="font-medium text-green-500">Outcome:</span> {reset.scenario.outcome}</p>
                        </div>
                      </div>

                      {/* Complete Button */}
                      <Button
                        variant={completedResets.includes(reset.label) ? "secondary" : "default"}
                        size="sm"
                        className="w-full"
                        onClick={() => handleComplete(reset.label)}
                        disabled={completedResets.includes(reset.label)}
                      >
                        {completedResets.includes(reset.label) ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Completed!
                          </>
                        ) : (
                          `I Did This - ${reset.label}`
                        )}
                      </Button>
                    </CardContent>
                  </motion.div>
                </CollapsibleContent>
              </AnimatePresence>
            </Collapsible>
          </Card>
        ))}
      </div>
    </div>
  );
}
