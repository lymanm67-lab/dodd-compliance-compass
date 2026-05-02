import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Loader2, Sparkles, Info } from "lucide-react";
import { useSnapshotPack } from "@/hooks/useSnapshotPack";
import { TrafficLightDomainGrid } from "./TrafficLightDomainGrid";
import type { SnapshotPack, AnswerValue } from "@/config/snapshotPacks";

const ANSWER_OPTIONS: { value: AnswerValue; label: string; cls: string }[] = [
  { value: "yes", label: "Yes", cls: "data-[state=checked]:bg-emerald-500" },
  { value: "partial", label: "Partial", cls: "data-[state=checked]:bg-amber-500" },
  { value: "no", label: "No", cls: "data-[state=checked]:bg-rose-500" },
  { value: "na", label: "N/A", cls: "data-[state=checked]:bg-slate-500" },
];

interface Props {
  pack: SnapshotPack;
}

export function ServiceLineSnapshotSection({ pack }: Props) {
  const { answers, setAnswer, rollups, loading, saving, completion, totalAnswered, totalQuestions } =
    useSnapshotPack(pack);

  if (loading) {
    return (
      <Card className="border-2 border-primary/20">
        <CardContent className="p-8 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Loading {pack.label}…</span>
        </CardContent>
      </Card>
    );
  }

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
            <Badge variant="secondary" className="flex-shrink-0">
              {totalAnswered} / {totalQuestions} answered
            </Badge>
          </div>
          <Progress value={completion * 100} className="h-2 mt-2" />
        </CardHeader>
      </Card>

      {/* Traffic-light rollup */}
      <TrafficLightDomainGrid rollups={rollups} />

      {/* Question list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Questions</CardTitle>
          <CardDescription>
            Answers auto-save. {saving && <span className="text-primary">Saving…</span>}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {pack.questions.map((q, idx) => (
            <div
              key={q.id}
              className="pb-4 border-b last:border-0 last:pb-0"
            >
              <div className="flex items-start gap-3 mb-2">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-muted text-xs font-bold flex items-center justify-center text-foreground">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground leading-snug">
                    {q.text}
                  </p>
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
                      <RadioGroupItem
                        value={opt.value}
                        id={`${q.id}-${opt.value}`}
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor={`${q.id}-${opt.value}`}
                        className={`cursor-pointer px-3 py-1.5 rounded-md text-xs font-medium border-2 transition-all ${
                          checked
                            ? opt.value === "yes"
                              ? "bg-emerald-500 text-white border-emerald-500"
                              : opt.value === "partial"
                                ? "bg-amber-500 text-white border-amber-500"
                                : opt.value === "no"
                                  ? "bg-rose-500 text-white border-rose-500"
                                  : "bg-slate-500 text-white border-slate-500"
                            : "bg-card text-foreground border-border hover:border-primary/40"
                        }`}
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
              💡 Your answers feed into Compliance Heatmap, Mock Audit, and Site Visit Prep.
              Run a full <strong>Mock Audit</strong> next to dig into red domains.
            </p>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
