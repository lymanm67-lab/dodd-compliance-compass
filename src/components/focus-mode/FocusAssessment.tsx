import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Brain, Users, Cog, Smartphone, HeartPulse, ChevronRight, CheckCircle2, Sparkles } from "lucide-react";

interface Props {
  onComplete: () => void;
}

const categories = [
  { id: "people", label: "People", icon: Users, color: "text-blue-400", bg: "bg-blue-500/20" },
  { id: "process", label: "Process", icon: Cog, color: "text-amber-400", bg: "bg-amber-500/20" },
  { id: "product", label: "Product", icon: Smartphone, color: "text-emerald-400", bg: "bg-emerald-500/20" },
  { id: "psychological", label: "Psychological", icon: HeartPulse, color: "text-rose-400", bg: "bg-rose-500/20" },
];

const questions = [
  { id: "q1", text: "Staff interruptions pull me away from important work", category: "people" },
  { id: "q2", text: "Phone calls and meetings consume most of my day", category: "people" },
  { id: "q3", text: "I spend more time answering questions than doing my own tasks", category: "people" },
  { id: "q4", text: "My priorities feel unclear at the start of most days", category: "process" },
  { id: "q5", text: "I don't have a consistent system for tracking compliance deadlines", category: "process" },
  { id: "q6", text: "I often work on whatever feels urgent instead of what's most important", category: "process" },
  { id: "q7", text: "Email and app notifications constantly break my concentration", category: "product" },
  { id: "q8", text: "I use too many tools and can't find what I need quickly", category: "product" },
  { id: "q9", text: "My inbox controls my schedule more than I do", category: "product" },
  { id: "q10", text: "I feel mentally exhausted before the day is halfway done", category: "psychological" },
  { id: "q11", text: "I procrastinate on important tasks because they feel overwhelming", category: "psychological" },
  { id: "q12", text: "Stress and anxiety make it hard to concentrate on compliance work", category: "psychological" },
];

const scaleOptions = [
  { value: 1, label: "Rarely" },
  { value: 2, label: "Sometimes" },
  { value: 3, label: "Often" },
  { value: 4, label: "Very Often" },
  { value: 5, label: "Always" },
];

const recommendations: Record<string, { title: string; description: string; plan: string }> = {
  people: {
    title: "People-Driven Distraction",
    description: "Your biggest focus challenge comes from staff interruptions, meetings, and constant requests from others. You're a natural problem-solver, but others' urgencies are overriding your priorities.",
    plan: "This week: Block two 45-minute 'deep work' windows daily. Use 'office hours' for staff questions. Delegate one recurring task to a team member.",
  },
  process: {
    title: "Process-Driven Distraction",
    description: "Your focus breaks down because of unclear systems, shifting priorities, and reactive workflows. Without a clear process, everything feels equally urgent.",
    plan: "This week: Define your Top 3 priorities each morning before opening email. Create one standard operating procedure for a recurring compliance task.",
  },
  product: {
    title: "Product-Driven Distraction",
    description: "Technology is working against you — too many tools, too many notifications, and an inbox that controls your day instead of supporting your goals.",
    plan: "This week: Turn off non-essential notifications. Check email only 3 times daily. Consolidate your tools — if it doesn't help compliance or leadership, remove it.",
  },
  psychological: {
    title: "Psychological-Driven Distraction",
    description: "Mental fatigue, overwhelm, and stress are your biggest barriers. The weight of responsibility makes it hard to focus, and procrastination becomes a coping mechanism.",
    plan: "This week: Start each day with a 2-minute breathing reset. Break large tasks into 15-minute chunks. End each day by writing one win — no matter how small.",
  },
};

export function FocusAssessment({ onComplete }: Props) {
  const { user } = useAuth();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [saving, setSaving] = useState(false);

  const progress = (currentQ / questions.length) * 100;
  const question = questions[currentQ];

  const handleAnswer = (value: number) => {
    const updated = { ...answers, [question.id]: value };
    setAnswers(updated);

    if (currentQ < questions.length - 1) {
      setTimeout(() => setCurrentQ(currentQ + 1), 300);
    } else {
      setShowResults(true);
    }
  };

  const getScores = () => {
    const scores: Record<string, number> = { people: 0, process: 0, product: 0, psychological: 0 };
    questions.forEach((q) => {
      if (answers[q.id]) scores[q.category] += answers[q.id];
    });
    return scores;
  };

  const getPrimaryType = () => {
    const scores = getScores();
    return Object.entries(scores).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  };

  const handleSave = async () => {
    if (!user?.id) { toast.error("Please sign in to save results"); return; }
    setSaving(true);
    const primaryType = getPrimaryType();
    const rec = recommendations[primaryType];
    try {
      await supabase.from("focus_assessments").insert({
        user_id: user.id,
        answers,
        primary_distraction_type: primaryType,
        scores: getScores(),
        recommended_plan: rec.plan,
      });
      toast.success("Assessment saved!");
      onComplete();
    } catch {
      toast.error("Failed to save assessment");
    } finally {
      setSaving(false);
    }
  };

  if (showResults) {
    const scores = getScores();
    const primaryType = getPrimaryType();
    const rec = recommendations[primaryType];
    const primaryCat = categories.find((c) => c.id === primaryType)!;
    const maxScore = 15;

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <Card className="bg-white/[0.06] border-white/10 text-white overflow-hidden">
          <div className="bg-gradient-to-r from-amber-500/20 to-amber-600/10 p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className={`h-12 w-12 rounded-xl ${primaryCat.bg} flex items-center justify-center`}>
                <primaryCat.icon className={`h-6 w-6 ${primaryCat.color}`} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-amber-400/70 mb-1">Your Primary Pattern</p>
                <h2 className="text-xl font-bold">{rec.title}</h2>
              </div>
            </div>
          </div>
          <CardContent className="p-6 space-y-6">
            <p className="text-white/70 leading-relaxed">{rec.description}</p>

            <div className="space-y-3">
              <p className="text-xs uppercase tracking-widest text-white/40">Distraction Breakdown</p>
              {categories.map((cat) => {
                const pct = Math.round((scores[cat.id] / maxScore) * 100);
                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <cat.icon className={`h-3.5 w-3.5 ${cat.color}`} />
                        <span className="text-white/80">{cat.label}</span>
                      </div>
                      <span className="text-white/50 text-xs">{pct}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className={`h-full rounded-full ${cat.id === primaryType ? "bg-amber-400" : "bg-white/30"}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-amber-300 mb-1">Your Focus Plan This Week</p>
                  <p className="text-sm text-white/70 leading-relaxed">{rec.plan}</p>
                </div>
              </div>
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-full bg-amber-500 hover:bg-amber-600 text-white">
              {saving ? "Saving..." : "Save & Start Daily Reset"}
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <Brain className="h-10 w-10 text-amber-400 mx-auto mb-3" />
        <h2 className="text-xl font-bold mb-1">Focus Assessment</h2>
        <p className="text-white/50 text-sm">Identify what pulls you off track most — 12 questions, under 2 minutes.</p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs text-white/40">
          <span>Question {currentQ + 1} of {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-1.5 bg-white/10 [&>div]:bg-amber-400" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
        >
          <Card className="bg-white/[0.06] border-white/10 text-white">
            <CardContent className="p-6">
              <p className="text-lg font-medium mb-6 leading-relaxed">{question.text}</p>
              <div className="grid grid-cols-5 gap-2">
                {scaleOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => handleAnswer(opt.value)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${
                      answers[question.id] === opt.value
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : "border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/[0.08] hover:border-white/20"
                    }`}
                  >
                    <span className="text-lg font-bold">{opt.value}</span>
                    <span className="text-[10px] leading-tight text-center">{opt.label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {currentQ > 0 && (
        <Button variant="ghost" onClick={() => setCurrentQ(currentQ - 1)} className="text-white/50 hover:text-white">
          ← Previous
        </Button>
      )}
    </motion.div>
  );
}
