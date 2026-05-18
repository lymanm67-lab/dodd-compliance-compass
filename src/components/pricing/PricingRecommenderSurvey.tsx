import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, Sparkles } from "lucide-react";
import type {
  SurveyAnswers,
  ClientBand,
  JourneyStage,
  Urgency,
  CoachingWant,
} from "@/lib/pricing/recommenderLogic";

interface Props {
  onComplete: (answers: SurveyAnswers) => void;
  onSkip: () => void;
}

type StepKey = "clients" | "journey" | "urgency" | "coaching";

const STEPS: Array<{
  key: StepKey;
  question: string;
  helper?: string;
  options: { value: string; label: string; sub?: string }[];
}> = [
  {
    key: "clients",
    question: "How many clients do you serve?",
    helper: "This is the biggest driver of which plan fits.",
    options: [
      { value: "lt5", label: "Under 5" },
      { value: "b5_15", label: "5–15" },
      { value: "b15_50", label: "15–50" },
      { value: "b50_100", label: "50–100" },
      { value: "gt100", label: "100+" },
    ],
  },
  {
    key: "journey",
    question: "Where are you in your DODD journey?",
    options: [
      { value: "pre_cert", label: "Pre-certification", sub: "Still building toward DODD approval" },
      { value: "just_cert", label: "Just certified", sub: "First 90 days post-approval" },
      { value: "established", label: "Established", sub: "Running steady operations" },
      { value: "multi_site", label: "Multi-site", sub: "Multiple locations or counties" },
    ],
  },
  {
    key: "urgency",
    question: "How urgent is your next audit or site visit?",
    options: [
      { value: "lt30", label: "Under 30 days", sub: "Crisis prep mode" },
      { value: "30_90", label: "30–90 days", sub: "Active prep window" },
      { value: "gt90", label: "More than 90 days" },
      { value: "none", label: "Nothing scheduled" },
    ],
  },
  {
    key: "coaching",
    question: "Do you want hands-on 1:1 coaching?",
    helper: "Coaching adds a dedicated consultant on top of the software.",
    options: [
      { value: "yes", label: "Yes, definitely", sub: "I want someone in my corner" },
      { value: "maybe", label: "Maybe", sub: "Show me both options" },
      { value: "no", label: "No, app only", sub: "I'll handle compliance myself" },
    ],
  },
];

export function PricingRecommenderSurvey({ onComplete, onSkip }: Props) {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Partial<SurveyAnswers>>({});

  const step = STEPS[stepIdx];
  const progress = ((stepIdx + (answers[step.key] ? 1 : 0)) / STEPS.length) * 100;

  function pick(value: string) {
    const next = { ...answers, [step.key]: value } as Partial<SurveyAnswers>;
    setAnswers(next);
    if (stepIdx === STEPS.length - 1) {
      onComplete(next as SurveyAnswers);
    } else {
      setTimeout(() => setStepIdx(stepIdx + 1), 180);
    }
  }

  return (
    <section className="py-12 bg-gradient-to-b from-primary/5 via-background to-background">
      <div className="container px-4 max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3">
            <Sparkles className="h-3 w-3" />
            Find your plan in 30 seconds
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            Answer 4 questions. Get one clear answer.
          </h1>
          <p className="text-muted-foreground">
            We'll match you to the right FocusOS plan and show you both the base price and the bundled coaching price.
          </p>
        </div>

        <Card className="p-6 md:p-8 border-2 border-primary/20 shadow-xl">
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">
                Step {stepIdx + 1} of {STEPS.length}
              </span>
              {stepIdx > 0 && (
                <button
                  onClick={() => setStepIdx(stepIdx - 1)}
                  className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                >
                  <ChevronLeft className="h-3 w-3" />
                  Back
                </button>
              )}
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step.key}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.18 }}
            >
              <h2 className="text-xl md:text-2xl font-display font-semibold text-foreground mb-1">
                {step.question}
              </h2>
              {step.helper && (
                <p className="text-sm text-muted-foreground mb-5">{step.helper}</p>
              )}
              {!step.helper && <div className="mb-5" />}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {step.options.map((opt) => {
                  const selected = answers[step.key] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => pick(opt.value)}
                      className={`text-left p-4 rounded-lg border-2 transition-all hover:border-primary hover:bg-primary/5 ${
                        selected
                          ? "border-primary bg-primary/10"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="font-semibold text-foreground">{opt.label}</div>
                      {opt.sub && (
                        <div className="text-xs text-muted-foreground mt-0.5">{opt.sub}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </Card>

        <div className="text-center mt-4">
          <Button variant="ghost" size="sm" onClick={onSkip} className="text-muted-foreground">
            Skip — show me all plans
          </Button>
        </div>
      </div>
    </section>
  );
}
