import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CalendarDays, Trophy, AlertTriangle, Clock, Target, Heart, ArrowRight, Plus, X } from "lucide-react";

function getWeekStart() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().split("T")[0];
}

export function WeeklyReset() {
  const { user } = useAuth();
  const [wins, setWins] = useState<string[]>(["", "", ""]);
  const [unfinished, setUnfinished] = useState<string[]>([""]);
  const [topDistraction, setTopDistraction] = useState("");
  const [bestTimeBlock, setBestTimeBlock] = useState("");
  const [complianceRisks, setComplianceRisks] = useState("");
  const [focusGoal, setFocusGoal] = useState("");
  const [wellbeingGoal, setWellbeingGoal] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const weekStart = getWeekStart();

  useEffect(() => {
    if (!user?.id) return;
    supabase.from("focus_weekly_resets").select("*").eq("user_id", user.id).eq("week_start", weekStart).maybeSingle()
      .then(({ data }) => {
        if (data) {
          setWins((data.wins as string[])?.length ? data.wins as string[] : ["", "", ""]);
          setUnfinished((data.unfinished_items as string[])?.length ? data.unfinished_items as string[] : [""]);
          setTopDistraction(data.top_distraction_pattern || "");
          setBestTimeBlock(data.best_time_block || "");
          setComplianceRisks(data.compliance_risks || "");
          setFocusGoal(data.focus_goal || "");
          setWellbeingGoal(data.wellbeing_goal || "");
          setSaved(true);
        }
      });
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    await supabase.from("focus_weekly_resets").upsert({
      user_id: user.id,
      week_start: weekStart,
      wins: wins.filter(Boolean),
      unfinished_items: unfinished.filter(Boolean),
      top_distraction_pattern: topDistraction,
      best_time_block: bestTimeBlock,
      compliance_risks: complianceRisks,
      focus_goal: focusGoal,
      wellbeing_goal: wellbeingGoal,
    }, { onConflict: "user_id,week_start" });
    setSaved(true);
    setSaving(false);
    toast.success("Weekly reset saved!");
  };

  const updateList = (list: string[], setList: (v: string[]) => void, i: number, val: string) => {
    const u = [...list]; u[i] = val; setList(u);
  };

  const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4 max-w-2xl mx-auto">
      <motion.div variants={item} className="text-center mb-4">
        <CalendarDays className="h-10 w-10 text-amber-400 mx-auto mb-2" />
        <h2 className="text-xl font-bold">Weekly Reset</h2>
        <p className="text-white/50 text-sm">Week of {new Date(weekStart + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
      </motion.div>

      {/* Wins */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Trophy className="h-3.5 w-3.5 text-amber-400" /> Wins this week
            </p>
            {wins.map((w, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-amber-400 font-bold text-sm w-5">{i + 1}.</span>
                <Input value={w} onChange={e => updateList(wins, setWins, i, e.target.value)}
                  placeholder="What went well..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* Unfinished */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40">Unfinished high-priority items</p>
            {unfinished.map((u, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input value={u} onChange={e => updateList(unfinished, setUnfinished, i, e.target.value)}
                  placeholder="Carry forward..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
                {unfinished.length > 1 && (
                  <button onClick={() => setUnfinished(unfinished.filter((_, idx) => idx !== i))}><X className="h-4 w-4 text-white/30" /></button>
                )}
              </div>
            ))}
            <Button variant="ghost" size="sm" onClick={() => setUnfinished([...unfinished, ""])} className="text-white/40 text-xs">
              <Plus className="h-3 w-3 mr-1" /> Add
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Pattern Fields */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-400" /> Top distraction pattern
            </p>
            <Input value={topDistraction} onChange={e => setTopDistraction(e.target.value)}
              placeholder="What kept pulling me off track..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
          </CardContent>
        </Card>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-blue-400" /> Most productive time block
            </p>
            <Input value={bestTimeBlock} onChange={e => setBestTimeBlock(e.target.value)}
              placeholder="e.g., 9am–11am before meetings..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
          </CardContent>
        </Card>
      </motion.div>

      {/* Compliance Risks */}
      <motion.div variants={item}>
        <Card className="bg-rose-500/5 border-rose-500/20 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-rose-400/60">Compliance tasks at risk</p>
            <Textarea value={complianceRisks} onChange={e => setComplianceRisks(e.target.value)}
              placeholder="Any compliance items that are falling behind..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30 min-h-[60px]" />
          </CardContent>
        </Card>
      </motion.div>

      {/* Goals */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Target className="h-3.5 w-3.5 text-amber-400" /> Focus goal for next week
            </p>
            <Input value={focusGoal} onChange={e => setFocusGoal(e.target.value)}
              placeholder="One focus goal..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
          </CardContent>
        </Card>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Heart className="h-3.5 w-3.5 text-pink-400" /> Wellbeing goal
            </p>
            <Input value={wellbeingGoal} onChange={e => setWellbeingGoal(e.target.value)}
              placeholder="One personal wellness goal..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Button onClick={handleSave} disabled={saving} className="w-full bg-amber-500 hover:bg-amber-600 text-white h-12 text-base font-semibold">
          {saved ? "Update Weekly Reset" : <><ArrowRight className="h-4 w-4 mr-2" /> Save Weekly Reset</>}
        </Button>
      </motion.div>
    </motion.div>
  );
}
