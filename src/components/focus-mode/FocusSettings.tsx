import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Settings, Bell, Moon, Timer, Brain, Shield } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "sonner";

export function FocusSettings() {
  const [dailyReminder, setDailyReminder] = useLocalStorage("focus_daily_reminder", true);
  const [shutdownReminder, setShutdownReminder] = useLocalStorage("focus_shutdown_reminder", true);
  const [weeklyReminder, setWeeklyReminder] = useLocalStorage("focus_weekly_reminder", true);
  const [coachingPrompts, setCoachingPrompts] = useLocalStorage("focus_coaching_prompts", true);
  const [defaultDuration, setDefaultDuration] = useLocalStorage("focus_default_duration", 25);
  const [ambientSound, setAmbientSound] = useLocalStorage("focus_ambient_sound", false);

  const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5 max-w-2xl mx-auto">
      <motion.div variants={item} className="text-center mb-4">
        <Settings className="h-10 w-10 text-amber-400 mx-auto mb-2" />
        <h2 className="text-xl font-bold">Focus Settings</h2>
        <p className="text-white/50 text-sm">Customize your focus experience.</p>
      </motion.div>

      {/* Notifications */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-4">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Bell className="h-3.5 w-3.5 text-amber-400" /> Reminders
            </p>
            <div className="space-y-3">
              {[
                { label: "Morning daily reset reminder", value: dailyReminder, set: setDailyReminder, icon: Brain },
                { label: "End-of-day shutdown reminder", value: shutdownReminder, set: setShutdownReminder, icon: Moon },
                { label: "Weekly reset reminder (Sunday)", value: weeklyReminder, set: setWeeklyReminder, icon: Shield },
                { label: "Coaching prompts", value: coachingPrompts, set: setCoachingPrompts, icon: Brain },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-white/30" />
                      <span className="text-sm text-white/70">{s.label}</span>
                    </div>
                    <Switch checked={s.value} onCheckedChange={s.set} />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Sprint Defaults */}
      <motion.div variants={item}>
        <Card className="bg-white/[0.06] border-white/10 text-white">
          <CardContent className="p-4 space-y-4">
            <p className="text-xs uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Timer className="h-3.5 w-3.5 text-amber-400" /> Sprint Defaults
            </p>
            <div>
              <p className="text-sm text-white/60 mb-3">Default sprint duration</p>
              <div className="grid grid-cols-3 gap-3">
                {[25, 40, 60].map(d => (
                  <button
                    key={d}
                    onClick={() => setDefaultDuration(d)}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      defaultDuration === d
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : "border-white/10 bg-white/[0.03] text-white/50 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className="text-lg font-bold">{d}</span>
                    <p className="text-[10px] mt-0.5">minutes</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/70">Ambient sound during sprints</span>
              <Switch checked={ambientSound} onCheckedChange={setAmbientSound} />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* About */}
      <motion.div variants={item}>
        <Card className="bg-gradient-to-r from-amber-500/10 to-amber-600/5 border-amber-500/20 text-white">
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-widest text-amber-400/70 mb-2">About Agency Focus Mode</p>
            <p className="text-sm text-white/60 leading-relaxed">
              Inspired by Dr. Lyman Montgomery's Focused-Driven philosophy, Agency Focus Mode helps DODD agency leaders 
              protect their attention, stay review-ready, and lead with clarity. Built for executives who want to stop 
              reacting and start leading with intention.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Button onClick={() => toast.success("Settings saved!")} className="w-full bg-amber-500 hover:bg-amber-600 text-white h-12 text-base font-semibold">
          Save Settings
        </Button>
      </motion.div>
    </motion.div>
  );
}
