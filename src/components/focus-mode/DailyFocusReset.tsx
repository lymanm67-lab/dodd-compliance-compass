import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Target, Shield, Users, Trash2, Sun, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";

const stressEmojis = [
  { value: 1, emoji: "😌", label: "Calm" },
  { value: 2, emoji: "🙂", label: "Good" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "😰", label: "Stressed" },
  { value: 5, emoji: "🔥", label: "Overwhelmed" },
];

const coachingPrompts = [
  "You don't need to finish everything today. You just need to finish the right things.",
  "Focus is not about doing more. It's about doing what matters — and letting go of the rest.",
  "Your compliance work protects real people. Give it the focused attention it deserves.",
  "Clarity comes from action, not from planning. Pick your top task and start.",
  "A leader who protects their focus protects their entire team.",
  "You are one focused hour away from real progress. Start now.",
  "Overwhelm is a signal, not a sentence. Simplify, prioritize, execute.",
  "The most productive leaders aren't busy — they're intentional.",
];

export function DailyFocusReset() {
  const { user } = useAuth();
  const [priorities, setPriorities] = useState(["", "", ""]);
  const [complianceTask, setComplianceTask] = useState("");
  const [leadershipTask, setLeadershipTask] = useState("");
  const [delegateTask, setDelegateTask] = useState("");
  const [eliminateTask, setEliminateTask] = useState("");
  const [stressLevel, setStressLevel] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [todayPrompt] = useState(() => coachingPrompts[new Date().getDay() % coachingPrompts.length]);

  useEffect(() => {
    if (!user?.id) return;
    const today = new Date().toISOString().split("T")[0];
    supabase
      .from("focus_daily_resets")
      .select("*")
      .eq("user_id", user.id)
      .eq("reset_date", today)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          const p = data.top_priorities as string[] | null;
          setPriorities(p && p.length >= 3 ? [p[0], p[1], p[2]] : ["", "", ""]);
          setComplianceTask(data.critical_compliance_task || "");
          setLeadershipTask(data.leadership_task || "");
          setDelegateTask(data.delegate_task || "");
          setEliminateTask(data.eliminate_task || "");
          setStressLevel(data.stress_level);
          setSaved(true);
        }
      });
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    const today = new Date().toISOString().split("T")[0];
    try {
      await supabase.from("focus_daily_resets").upsert({
        user_id: user.id,
        reset_date: today,
        top_priorities: priorities,
        critical_compliance_task: complianceTask,
        leadership_task: leadershipTask,
        delegate_task: delegateTask,
        eliminate_task: eliminateTask,
        stress_level: stressLevel,
        coaching_prompt: todayPrompt,
        completed: true,
      }, { onConflict: "user_id,reset_date" });
      setSaved(true);
      toast.success("Daily reset saved!");
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const stagger = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4">
      {/* Coaching Prompt */}
      <motion.div variants={item}>
        <Card className="bg-gradient-to-r from-amber-500/10 to-amber-600/5 border-amber-500/20 text-white">
          <CardContent className="p-4 flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-widest text-amber-400/70 mb-1">Today's Coaching</p>
              <p className="text-sm text-white/80 italic leading-relaxed">"{todayPrompt}"</p>
              <p className="text-[10px] text-white/30 mt-2">— Inspired by Dr. Lyman Montgomery's Focused-Driven philosophy</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stress Check */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-widest text-white/40 mb-3 flex items-center gap-2">
              <Sun className="h-3.5 w-3.5" /> How are you feeling right now?
            </p>
            <div className="flex gap-2 justify-between">
              {stressEmojis.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setStressLevel(s.value)}
                  className={`flex-1 flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${
                    stressLevel === s.value
                      ? "border-amber-400 bg-amber-500/20"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="text-2xl">{s.emoji}</span>
                  <span className="text-[10px] text-white/50">{s.label}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Top 3 Priorities */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-3">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Target className="h-3.5 w-3.5 text-amber-400" /> Today's Top 3 Priorities
            </p>
            {priorities.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-amber-400 font-bold text-sm w-5">{i + 1}.</span>
                <Input
                  value={p}
                  onChange={(e) => {
                    const updated = [...priorities];
                    updated[i] = e.target.value;
                    setPriorities(updated);
                  }}
                  placeholder={i === 0 ? "Most important task today..." : i === 1 ? "Second priority..." : "Third priority..."}
                  className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30 focus-visible:ring-amber-500/30"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* Task Buckets */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Shield className="h-3.5 w-3.5 text-rose-400" /> Critical Compliance Task
            </p>
            <Input
              value={complianceTask}
              onChange={(e) => setComplianceTask(e.target.value)}
              placeholder="What compliance item can't wait?"
              className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30 focus-visible:ring-rose-500/30"
            />
          </CardContent>
        </Card>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Target className="h-3.5 w-3.5 text-blue-400" /> Leadership Task
            </p>
            <Input
              value={leadershipTask}
              onChange={(e) => setLeadershipTask(e.target.value)}
              placeholder="What leadership action matters most?"
              className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30 focus-visible:ring-blue-500/30"
            />
          </CardContent>
        </Card>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-violet-400" /> Delegate
            </p>
            <Input
              value={delegateTask}
              onChange={(e) => setDelegateTask(e.target.value)}
              placeholder="What can someone else handle?"
              className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30 focus-visible:ring-violet-500/30"
            />
          </CardContent>
        </Card>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Trash2 className="h-3.5 w-3.5 text-gray-400" /> Eliminate or Delay
            </p>
            <Input
              value={eliminateTask}
              onChange={(e) => setEliminateTask(e.target.value)}
              placeholder="What doesn't need your attention today?"
              className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30 focus-visible:ring-gray-500/30"
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Save */}
      <motion.div variants={item}>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-amber-500 hover:bg-amber-600 text-white h-12 text-base font-semibold"
        >
          {saved ? (
            <>
              <CheckCircle2 className="h-4 w-4 mr-2" /> Update Daily Reset
            </>
          ) : (
            <>
              Lock In Focus <ArrowRight className="h-4 w-4 ml-2" />
            </>
          )}
        </Button>
      </motion.div>
    </motion.div>
  );
}
