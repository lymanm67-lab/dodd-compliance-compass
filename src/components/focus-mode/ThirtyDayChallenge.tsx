import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Flame, CheckCircle2, Circle, Trophy, ChevronDown, ChevronUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const challengeDays = [
  { day: 1, title: "Identify Your Biggest Distraction", desc: "Write down the #1 thing that pulls your focus every day." },
  { day: 2, title: "Clean Up Your Workspace", desc: "Clear your desk, close browser tabs, and organize your digital workspace." },
  { day: 3, title: "Define Your Top 3 Priorities", desc: "What are the 3 things that matter most this week?" },
  { day: 4, title: "Silence Unnecessary Notifications", desc: "Turn off alerts that don't serve your highest priorities." },
  { day: 5, title: "Create Your First Deep Work Block", desc: "Schedule 60 uninterrupted minutes and protect that time." },
  { day: 6, title: "Delegate One Task", desc: "Hand off something that doesn't require your expertise." },
  { day: 7, title: "Do a Weekly Reset", desc: "Review your wins, patterns, and plan for next week." },
  { day: 8, title: "Set a Morning Intention", desc: "Before opening email, decide your #1 priority for the day." },
  { day: 9, title: "Track Every Interruption Today", desc: "Log what pulls you off task — people, email, phone, or yourself." },
  { day: 10, title: "Practice the 2-Minute Rule", desc: "If it takes under 2 minutes, do it now. Otherwise, schedule it." },
  { day: 11, title: "Batch Your Communication", desc: "Check email and messages only at set times today." },
  { day: 12, title: "Review One Compliance Document", desc: "Spend 30 focused minutes on a compliance item that's overdue." },
  { day: 13, title: "Say No to One Thing", desc: "Decline or defer a request that doesn't align with your priorities." },
  { day: 14, title: "Mid-Challenge Reflection", desc: "What's working? What's not? Adjust your approach." },
  { day: 15, title: "Create a Decision Template", desc: "Build a simple framework for recurring decisions to save mental energy." },
  { day: 16, title: "Staff Check-In Block", desc: "Schedule a set time for staff questions instead of being available all day." },
  { day: 17, title: "Complete One Dreaded Task", desc: "Tackle the task you've been avoiding. Start with just 10 minutes." },
  { day: 18, title: "Audit Your Meeting Schedule", desc: "Cancel or shorten one meeting that isn't essential." },
  { day: 19, title: "Practice the Refocus Flow", desc: "Use the Refocus Now tool when you get interrupted today." },
  { day: 20, title: "Document a Process", desc: "Write down steps for one task so it can be delegated next time." },
  { day: 21, title: "Digital Declutter", desc: "Unsubscribe from 5 emails. Delete 3 unused apps." },
  { day: 22, title: "Protect Your Best Hour", desc: "Identify your peak productivity hour and guard it fiercely." },
  { day: 23, title: "Practice Gratitude Journaling", desc: "Write 3 things you're grateful for about your work." },
  { day: 24, title: "Do a Compliance Spot-Check", desc: "Pick one random file and verify it's audit-ready." },
  { day: 25, title: "Teach Focus to Your Team", desc: "Share one focus tip with your staff today." },
  { day: 26, title: "Create an End-of-Day Ritual", desc: "Use the Shutdown routine to close every workday this week." },
  { day: 27, title: "Plan Your Ideal Week", desc: "Map out your ideal schedule with focus blocks, meetings, and breaks." },
  { day: 28, title: "Review Your Distraction Patterns", desc: "Check the Interruption Tracker for trends over the last month." },
  { day: 29, title: "Write Your Focus Commitment", desc: "Write a personal statement about how you'll protect your focus going forward." },
  { day: 30, title: "Celebrate Your Progress", desc: "You did it! Review your growth and set goals for the next 30 days." },
];

export function ThirtyDayChallenge() {
  const { user } = useAuth();
  const [progress, setProgressData] = useState<Record<number, { completed: boolean; notes: string }>>({});
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [noteText, setNoteText] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    supabase.from("focus_challenge_progress").select("challenge_day, completed, notes").eq("user_id", user.id)
      .then(({ data }) => {
        if (data) {
          const map: Record<number, { completed: boolean; notes: string }> = {};
          data.forEach(d => { map[d.challenge_day] = { completed: d.completed ?? false, notes: d.notes || "" }; });
          setProgressData(map);
        }
      });
  }, [user?.id]);

  const completedCount = Object.values(progress).filter(p => p.completed).length;
  const pct = Math.round((completedCount / 30) * 100);

  const toggleDay = async (day: number) => {
    if (!user?.id) return;
    const current = progress[day];
    const newCompleted = !current?.completed;
    await supabase.from("focus_challenge_progress").upsert({
      user_id: user.id,
      challenge_day: day,
      completed: newCompleted,
      completed_at: newCompleted ? new Date().toISOString() : null,
      notes: current?.notes || noteText || null,
    }, { onConflict: "user_id,challenge_day" });
    setProgressData({ ...progress, [day]: { completed: newCompleted, notes: current?.notes || noteText } });
    if (newCompleted) toast.success(`Day ${day} complete!`);
  };

  const saveNote = async (day: number) => {
    if (!user?.id) return;
    await supabase.from("focus_challenge_progress").upsert({
      user_id: user.id,
      challenge_day: day,
      completed: progress[day]?.completed ?? false,
      notes: noteText,
    }, { onConflict: "user_id,challenge_day" });
    setProgressData({ ...progress, [day]: { ...progress[day], completed: progress[day]?.completed ?? false, notes: noteText } });
    toast.success("Note saved");
  };

  const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.02 } } };
  const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5">
      {/* Header */}
      <motion.div variants={item} className="text-center">
        <Flame className="h-10 w-10 text-amber-400 mx-auto mb-2" />
        <h2 className="text-xl font-bold">30-Day Focus Challenge</h2>
        <p className="text-white/50 text-sm">Small daily wins that build lasting focus habits.</p>
      </motion.div>

      {/* Progress */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4">
            <div className="flex justify-between text-xs text-white/50 mb-2">
              <span className="flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-amber-400" /> {completedCount}/30 days</span>
              <span>{pct}%</span>
            </div>
            <Progress value={pct} className="h-2 bg-white/[0.06] [&>div]:bg-gradient-to-r [&>div]:from-amber-400 [&>div]:to-amber-600" />
          </CardContent>
        </Card>
      </motion.div>

      {/* Days */}
      <div className="space-y-2">
        {challengeDays.map(cd => {
          const p = progress[cd.day];
          const isExpanded = expandedDay === cd.day;
          return (
            <motion.div key={cd.day} variants={item}>
              <Card className={`border transition-all ${p?.completed ? "bg-emerald-500/5 border-emerald-500/20" : "bg-white/[0.04] border-white/10"} text-white`}>
                <CardContent className="p-0">
                  <button
                    onClick={() => { setExpandedDay(isExpanded ? null : cd.day); setNoteText(p?.notes || ""); }}
                    className="w-full flex items-center gap-3 p-3 text-left"
                  >
                    <button onClick={e => { e.stopPropagation(); toggleDay(cd.day); }}
                      className="shrink-0">
                      {p?.completed ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <Circle className="h-5 w-5 text-white/20" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${p?.completed ? "text-emerald-300" : "text-white/80"}`}>
                        <span className="text-white/30 mr-2">Day {cd.day}</span>{cd.title}
                      </p>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-white/30 shrink-0" /> : <ChevronDown className="h-4 w-4 text-white/30 shrink-0" />}
                  </button>
                  {isExpanded && (
                    <div className="px-3 pb-3 pt-0 space-y-3 border-t border-white/5">
                      <p className="text-sm text-white/50 pt-3">{cd.desc}</p>
                      <Textarea
                        value={noteText}
                        onChange={e => setNoteText(e.target.value)}
                        placeholder="Your notes for this challenge..."
                        className="bg-white/[0.04] border-white/10 text-white placeholder:text-white/30 min-h-[60px]"
                      />
                      <Button onClick={() => saveNote(cd.day)} size="sm" className="bg-amber-500 hover:bg-amber-600 text-white">
                        Save Note
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
