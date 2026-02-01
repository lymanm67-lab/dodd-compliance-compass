import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, CheckCircle2, AlertTriangle, Lightbulb } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

interface QuickResetData {
  label: string;
  icon: string;
  desc: string;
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

export function QuickResetCards() {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [completedResets, setCompletedResets] = useState<string[]>([]);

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
        <h3 className="text-lg font-semibold">Quick Resets</h3>
        {completedResets.length > 0 && (
          <Badge variant="secondary" className="bg-green-500/10 text-green-600">
            {completedResets.length}/4 completed today
          </Badge>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {QUICK_RESETS_DATA.map((reset) => (
          <Card 
            key={reset.label} 
            className={`transition-all ${
              completedResets.includes(reset.label) 
                ? 'border-green-500/30 bg-green-500/5' 
                : 'hover:border-primary/30'
            }`}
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
                    {expandedCard === reset.label ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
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
