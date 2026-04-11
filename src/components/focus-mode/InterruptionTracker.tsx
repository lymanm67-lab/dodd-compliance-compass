import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AlertTriangle, Users, Mail, Phone, Calendar, Flame, Smartphone, Brain, HelpCircle, Heart, TrendingUp } from "lucide-react";

const interruptionTypes = [
  { id: "staff", label: "Staff Interruption", icon: Users, color: "text-violet-400" },
  { id: "email", label: "Email", icon: Mail, color: "text-blue-400" },
  { id: "phone", label: "Phone Call", icon: Phone, color: "text-cyan-400" },
  { id: "meeting", label: "Meeting", icon: Calendar, color: "text-amber-400" },
  { id: "emergency", label: "Emergency", icon: Flame, color: "text-rose-400" },
  { id: "social_media", label: "Social Media", icon: Smartphone, color: "text-pink-400" },
  { id: "fatigue", label: "Fatigue", icon: Brain, color: "text-gray-400" },
  { id: "procrastination", label: "Procrastination", icon: HelpCircle, color: "text-orange-400" },
  { id: "unclear_task", label: "Unclear Task", icon: HelpCircle, color: "text-yellow-400" },
  { id: "emotional_stress", label: "Emotional Stress", icon: Heart, color: "text-red-400" },
];

type Interruption = { id: string; interruption_type: string; created_at: string };

export function InterruptionTracker() {
  const { user } = useAuth();
  const [interruptions, setInterruptions] = useState<Interruption[]>([]);
  const [logging, setLogging] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    supabase
      .from("focus_interruptions")
      .select("id, interruption_type, created_at")
      .eq("user_id", user.id)
      .gte("created_at", sevenDaysAgo.toISOString())
      .order("created_at", { ascending: false })
      .then(({ data }) => { if (data) setInterruptions(data); });
  }, [user?.id]);

  const logInterruption = async (type: string) => {
    if (!user?.id) return;
    setLogging(type);
    const { data } = await supabase.from("focus_interruptions").insert({
      user_id: user.id,
      interruption_type: type,
    }).select("id, interruption_type, created_at").single();
    if (data) {
      setInterruptions([data, ...interruptions]);
      toast.success("Interruption logged");
    }
    setLogging(null);
  };

  // Weekly patterns
  const typeCounts: Record<string, number> = {};
  interruptions.forEach(i => {
    typeCounts[i.interruption_type] = (typeCounts[i.interruption_type] || 0) + 1;
  });
  const sortedTypes = Object.entries(typeCounts).sort((a, b) => b[1] - a[1]);
  const maxCount = sortedTypes.length > 0 ? sortedTypes[0][1] : 1;

  // Time of day distribution
  const hourCounts: Record<number, number> = {};
  interruptions.forEach(i => {
    const h = new Date(i.created_at).getHours();
    hourCounts[h] = (hourCounts[h] || 0) + 1;
  });
  const peakHour = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
  const peakLabel = peakHour ? `${Number(peakHour[0]) % 12 || 12}${Number(peakHour[0]) >= 12 ? "pm" : "am"}` : "—";

  const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
  const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5">
      {/* Quick Log */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-widest text-white/40 mb-3 flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" /> What just pulled you off track?
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {interruptionTypes.map(t => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => logInterruption(t.id)}
                    disabled={logging === t.id}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] transition-all text-center"
                  >
                    <Icon className={`h-4 w-4 ${t.color}`} />
                    <span className="text-[10px] text-white/60 leading-tight">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Weekly Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div variants={item}>
          <Card className="bg-white/[0.06] border-white/10 text-white">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-amber-400">{interruptions.length}</p>
              <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Interruptions (7 days)</p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="bg-white/[0.06] border-white/10 text-white">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-rose-400">{sortedTypes[0]?.[0]?.replace("_", " ") || "—"}</p>
              <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Top Distraction</p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="bg-white/[0.06] border-white/10 text-white">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-blue-400">{peakLabel}</p>
              <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Most Interrupted Hour</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Pattern Bars */}
      {sortedTypes.length > 0 && (
        <motion.div variants={item}>
          <Card className="bg-white/[0.06] border-white/10 text-white">
            <CardContent className="p-4 space-y-3">
              <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
                <TrendingUp className="h-3.5 w-3.5 text-amber-400" /> Weekly Patterns
              </p>
              {sortedTypes.map(([type, count]) => {
                const meta = interruptionTypes.find(t => t.id === type);
                return (
                  <div key={type} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-white/60 capitalize">{type.replace("_", " ")}</span>
                      <span className="text-white/40">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(count / maxCount) * 100}%` }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className={`h-full rounded-full ${meta?.color.replace("text-", "bg-") || "bg-amber-400"}`}
                      />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
