import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Info, RotateCcw, Sparkles, Truck, Users, Briefcase, HeartPulse, Lock } from "lucide-react";
import { SNAPSHOT_PACKS } from "@/config/snapshotPacks";
import type { AnswerValue, SnapshotPack } from "@/config/snapshotPacks";
import { rollupDomains } from "@/config/snapshotPacks";
import { TrafficLightDomainGrid } from "./TrafficLightDomainGrid";
import { DomainRecommendationsPanel } from "./DomainRecommendationsPanel";
import { toast } from "sonner";

const STORAGE_PREFIX = "focusos.snapshot.v1.";

interface ServiceLineOption {
  code: string;
  label: string;
  description: string;
  icon: typeof Truck;
  available: boolean;
}

const SERVICE_LINES: ServiceLineOption[] = [
  {
    code: "NMT",
    label: "Non-Medical Transportation",
    description: "Vehicle safety, driver credentials, trip documentation, and billing accuracy.",
    icon: Truck,
    available: true,
  },
  {
    code: "ADS",
    label: "Adult Day Services",
    description: "Site staffing ratios, activity programming, meal service, and PCP alignment.",
    icon: Users,
    available: false,
  },
  {
    code: "VOCHAB",
    label: "Vocational Habilitation",
    description: "Job-discovery, employment goals, integrated wages, and outcome tracking.",
    icon: Briefcase,
    available: false,
  },
  {
    code: "HOME_HEALTH_RN",
    label: "Home Health (RN)",
    description: "OASIS-E1, plan of care signatures, and skilled nursing visit notes.",
    icon: HeartPulse,
    available: false,
  },
];

const ANSWER_OPTIONS: { value: AnswerValue; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "partial", label: "Partial" },
  { value: "no", label: "No" },
  { value: "na", label: "N/A" },
];

function answerStyles(value: AnswerValue, checked: boolean) {
  if (!checked) return "bg-card text-foreground border-border hover:border-primary/40";
  switch (value) {
    case "yes": return "bg-emerald-500 text-white border-emerald-500";
    case "partial": return "bg-amber-500 text-white border-amber-500";
    case "no": return "bg-rose-500 text-white border-rose-500";
    case "na": return "bg-slate-500 text-white border-slate-500";
  }
}

export function ComplianceSnapshotTab() {
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const pack: SnapshotPack | null = selectedCode ? SNAPSHOT_PACKS[selectedCode] ?? null : null;
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});

  // Load answers from localStorage when pack changes
  useEffect(() => {
    if (!pack) return;
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + pack.id);
      setAnswers(raw ? JSON.parse(raw) : {});
    } catch {
      setAnswers({});
    }
  }, [pack]);

  const setAnswer = (qid: string, value: AnswerValue) => {
    if (!pack) return;
    const next = { ...answers, [qid]: value };
    setAnswers(next);
    try {
      localStorage.setItem(STORAGE_PREFIX + pack.id, JSON.stringify(next));
    } catch {
      toast.error("Couldn't save answer locally");
    }
  };

  const reset = () => {
    if (!pack) return;
    if (!confirm("Clear all answers for this snapshot? This can't be undone.")) return;
    localStorage.removeItem(STORAGE_PREFIX + pack.id);
    setAnswers({});
    toast.success("Snapshot cleared");
  };

  const rollups = useMemo(() => (pack ? rollupDomains(pack, answers) : []), [pack, answers]);
  const totalAnswered = pack ? pack.questions.filter((q) => answers[q.id]).length : 0;
  const totalQuestions = pack?.questions.length ?? 0;
  const completion = totalQuestions ? totalAnswered / totalQuestions : 0;

  // Picker view
  if (!pack) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Sparkles className="h-5 w-5 text-primary" />
              Pick a service line
            </CardTitle>
            <CardDescription>
              Each pack scores you across 5 domains: Compliance, Safety, Documentation, Staff Readiness, and Billing.
              Answers are saved on this device only (v1).
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2">
          {SERVICE_LINES.map((sl, idx) => {
            const Icon = sl.icon;
            const Inner = (
              <Card
                className={`h-full border-2 transition-all ${
                  sl.available
                    ? "border-border hover:border-primary hover:shadow-md cursor-pointer"
                    : "border-dashed opacity-60 cursor-not-allowed"
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${sl.available ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                      {sl.available ? <Icon className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <p className="font-semibold text-sm text-foreground">{sl.label}</p>
                        <Badge
                          variant={sl.available ? "default" : "secondary"}
                          className="text-[10px]"
                        >
                          {sl.available ? "Available" : "Coming soon"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-snug">
                        {sl.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
            return (
              <motion.div
                key={sl.code}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => sl.available && setSelectedCode(sl.code)}
              >
                {Inner}
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    );
  }

  // Questionnaire + dashboard view
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      className="space-y-4"
    >
      <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex-1 min-w-0">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Sparkles className="h-5 w-5 text-primary" />
                {pack.label}
              </CardTitle>
              <CardDescription className="mt-1">{pack.description}</CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant="secondary">
                {totalAnswered} / {totalQuestions} answered
              </Badge>
              <Button variant="outline" size="sm" onClick={() => setSelectedCode(null)}>
                <ArrowLeft className="h-3 w-3 mr-1" />
                Switch
              </Button>
              <Button variant="outline" size="sm" onClick={reset} disabled={totalAnswered === 0}>
                <RotateCcw className="h-3 w-3 mr-1" />
                Reset
              </Button>
            </div>
          </div>
          <Progress value={completion * 100} className="h-2 mt-2" />
        </CardHeader>
      </Card>

      <TrafficLightDomainGrid rollups={rollups} />

      <DomainRecommendationsPanel rollups={rollups} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Questions</CardTitle>
          <CardDescription>Answers save automatically on this device.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {pack.questions.map((q, idx) => (
            <div key={q.id} className="pb-4 border-b last:border-0 last:pb-0">
              <div className="flex items-start gap-3 mb-2">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-muted text-xs font-bold flex items-center justify-center text-foreground">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground leading-snug">{q.text}</p>
                  {q.helpText && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-start gap-1">
                      <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      <span>{q.helpText}</span>
                    </p>
                  )}
                  {q.citation && (
                    <Badge variant="outline" className="mt-1.5 text-[10px] font-mono">
                      {q.citation}
                    </Badge>
                  )}
                </div>
              </div>
              <RadioGroup
                value={answers[q.id] ?? ""}
                onValueChange={(v) => setAnswer(q.id, v as AnswerValue)}
                className="flex flex-wrap gap-2 ml-9"
              >
                {ANSWER_OPTIONS.map((opt) => {
                  const checked = answers[q.id] === opt.value;
                  return (
                    <div key={opt.value}>
                      <RadioGroupItem value={opt.value} id={`${q.id}-${opt.value}`} className="peer sr-only" />
                      <Label
                        htmlFor={`${q.id}-${opt.value}`}
                        className={`cursor-pointer px-3 py-1.5 rounded-md text-xs font-medium border-2 transition-all ${answerStyles(opt.value, checked)}`}
                      >
                        {opt.label}
                      </Label>
                    </div>
                  );
                })}
              </RadioGroup>
            </div>
          ))}
        </CardContent>
      </Card>

      {totalAnswered > 0 && (
        <Card className="bg-muted/40">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              💡 Red domains are your highest-leverage fixes. Run a full <strong>Mock Audit</strong> next to dig in.
            </p>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
