import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Moon, CheckCircle2, Plus, X, Star, ArrowRight, Sparkles } from "lucide-react";

const closingQuotes = [
  "You showed up today. That matters more than you think.",
  "Progress isn't perfection. You moved forward — that's enough.",
  "Rest well tonight. Tomorrow, you'll lead with even more clarity.",
  "The discipline you practiced today protects your team tomorrow.",
  "Let go of what didn't happen. Focus on what did.",
];

export function EndOfDayShutdown() {
  const { user } = useAuth();
  const [completedTasks, setCompletedTasks] = useState<string[]>([""]);
  const [unfinishedTasks, setUnfinishedTasks] = useState<string[]>([""]);
  const [topDistraction, setTopDistraction] = useState("");
  const [firstTomorrow, setFirstTomorrow] = useState("");
  const [noteToSelf, setNoteToSelf] = useState("");
  const [focusRating, setFocusRating] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [quote] = useState(() => closingQuotes[new Date().getDay() % closingQuotes.length]);

  useEffect(() => {
    if (!user?.id) return;
    const today = new Date().toISOString().split("T")[0];
    supabase.from("focus_shutdown_logs").select("*").eq("user_id", user.id).eq("shutdown_date", today).maybeSingle()
      .then(({ data }) => {
        if (data) {
          setCompletedTasks((data.completed_tasks as string[])?.length ? data.completed_tasks as string[] : [""]);
          setUnfinishedTasks((data.unfinished_tasks as string[])?.length ? data.unfinished_tasks as string[] : [""]);
          setTopDistraction(data.top_distraction || "");
          setFirstTomorrow(data.first_tomorrow || "");
          setNoteToSelf(data.note_to_self || "");
          setFocusRating(data.focus_rating);
          setSaved(true);
        }
      });
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    const today = new Date().toISOString().split("T")[0];
    await supabase.from("focus_shutdown_logs").upsert({
      user_id: user.id,
      shutdown_date: today,
      completed_tasks: completedTasks.filter(Boolean),
      unfinished_tasks: unfinishedTasks.filter(Boolean),
      top_distraction: topDistraction,
      first_tomorrow: firstTomorrow,
      note_to_self: noteToSelf,
      focus_rating: focusRating,
      closing_reflection: quote,
    }, { onConflict: "user_id,shutdown_date" });
    setSaved(true);
    setSaving(false);
    toast.success("Shutdown routine saved. Rest well.");
  };

  const updateList = (list: string[], setList: (v: string[]) => void, i: number, val: string) => {
    const updated = [...list]; updated[i] = val; setList(updated);
  };

  const addToList = (list: string[], setList: (v: string[]) => void) => setList([...list, ""]);
  const removeFromList = (list: string[], setList: (v: string[]) => void, i: number) => setList(list.filter((_, idx) => idx !== i));

  const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4 max-w-2xl mx-auto">
      <motion.div variants={item} className="text-center mb-4">
        <Moon className="h-10 w-10 text-indigo-400 mx-auto mb-2" />
        <h2 className="text-xl font-bold">End-of-Day Shutdown</h2>
        <p className="text-white/50 text-sm">Close out today with intention.</p>
      </motion.div>

      {/* Completed */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> What did I complete today?
            </p>
            {completedTasks.map((t, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input value={t} onChange={e => updateList(completedTasks, setCompletedTasks, i, e.target.value)}
                  placeholder="Completed task..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
                {completedTasks.length > 1 && (
                  <button onClick={() => removeFromList(completedTasks, setCompletedTasks, i)}><X className="h-4 w-4 text-white/30" /></button>
                )}
              </div>
            ))}
            <Button variant="ghost" size="sm" onClick={() => addToList(completedTasks, setCompletedTasks)} className="text-white/40 text-xs">
              <Plus className="h-3 w-3 mr-1" /> Add more
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Unfinished */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40">What remains unfinished?</p>
            {unfinishedTasks.map((t, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input value={t} onChange={e => updateList(unfinishedTasks, setUnfinishedTasks, i, e.target.value)}
                  placeholder="Unfinished task..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
                {unfinishedTasks.length > 1 && (
                  <button onClick={() => removeFromList(unfinishedTasks, setUnfinishedTasks, i)}><X className="h-4 w-4 text-white/30" /></button>
                )}
              </div>
            ))}
            <Button variant="ghost" size="sm" onClick={() => addToList(unfinishedTasks, setUnfinishedTasks)} className="text-white/40 text-xs">
              <Plus className="h-3 w-3 mr-1" /> Add more
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Fields */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40">First thing tomorrow</p>
            <Input value={firstTomorrow} onChange={e => setFirstTomorrow(e.target.value)}
              placeholder="My #1 priority tomorrow..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
          </CardContent>
        </Card>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40">What distracted me most?</p>
            <Input value={topDistraction} onChange={e => setTopDistraction(e.target.value)}
              placeholder="Biggest distraction today..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30" />
          </CardContent>
        </Card>
      </motion.div>

      {/* Focus Rating */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-widest text-white/40 mb-3">Did I stay focused on what mattered?</p>
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} onClick={() => setFocusRating(n)}
                  className={`p-2 transition-all ${focusRating && focusRating >= n ? "text-amber-400" : "text-white/20"}`}>
                  <Star className="h-7 w-7" fill={focusRating && focusRating >= n ? "currentColor" : "none"} />
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Note to Self */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40">Note to self for tomorrow</p>
            <Textarea value={noteToSelf} onChange={e => setNoteToSelf(e.target.value)}
              placeholder="Anything you want to remember..." className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30 min-h-[60px]" />
          </CardContent>
        </Card>
      </motion.div>

      {/* Closing Quote */}
      <motion.div variants={item}>
        <Card className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/20 text-white">
          <CardContent className="p-4 flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-indigo-400 mt-0.5 shrink-0" />
            <p className="text-sm text-white/70 italic">"{quote}"</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Save */}
      <motion.div variants={item}>
        <Button onClick={handleSave} disabled={saving} className="w-full bg-indigo-500 hover:bg-indigo-600 text-white h-12 text-base font-semibold">
          {saved ? "Update Shutdown Log" : <><Moon className="h-4 w-4 mr-2" /> Complete Shutdown</>}
        </Button>
      </motion.div>
    </motion.div>
  );
}
