import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { FocusAssessment } from "@/components/focus-mode/FocusAssessment";
import { DailyFocusReset } from "@/components/focus-mode/DailyFocusReset";
import { DeepWorkSprint } from "@/components/focus-mode/DeepWorkSprint";
import { RefocusNow } from "@/components/focus-mode/RefocusNow";
import { CompliancePriorityBoard } from "@/components/focus-mode/CompliancePriorityBoard";
import { InterruptionTracker } from "@/components/focus-mode/InterruptionTracker";
import { EndOfDayShutdown } from "@/components/focus-mode/EndOfDayShutdown";
import { WeeklyReset } from "@/components/focus-mode/WeeklyReset";
import { ThirtyDayChallenge } from "@/components/focus-mode/ThirtyDayChallenge";
import { FocusSettings } from "@/components/focus-mode/FocusSettings";
import { motion } from "framer-motion";
import { Brain, Target, Timer, RotateCcw, Shield, AlertTriangle, Moon, CalendarDays, Flame, Settings } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const tabs = [
  { value: "assessment", label: "Assessment", icon: Brain },
  { value: "dashboard", label: "Daily Reset", icon: Target },
  { value: "sprint", label: "Deep Work", icon: Timer },
  { value: "refocus", label: "Refocus", icon: RotateCcw },
  { value: "priorities", label: "Priorities", icon: Shield },
  { value: "interruptions", label: "Interruptions", icon: AlertTriangle },
  { value: "shutdown", label: "Shutdown", icon: Moon },
  { value: "weekly", label: "Weekly", icon: CalendarDays },
  { value: "challenge", label: "30-Day", icon: Flame },
  { value: "settings", label: "Settings", icon: Settings },
];

export default function AgencyFocusModePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useLocalStorage("focusModeTab", "dashboard");
  const [hasAssessment, setHasAssessment] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from("focus_assessments")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        setHasAssessment(!!data);
        if (!data) setActiveTab("assessment");
      });
  }, [user?.id]);

  return (
    <>
      <Helmet>
        <title>Agency Focus Mode | FocusOS</title>
        <meta name="description" content="Executive clarity and productivity system for DODD agency leaders" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-[#0a1628] via-[#0f1d35] to-[#162544] text-white">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-b border-white/10 bg-white/[0.03] backdrop-blur-sm"
        >
          <div className="max-w-6xl mx-auto px-4 py-6">
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
                  Agency Focus Mode
                </h1>
                <p className="text-sm text-white/50">
                  Protect your attention. Stay review-ready. Lead with clarity.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-4 py-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <ScrollArea className="w-full mb-6">
              <TabsList className="bg-white/[0.06] border border-white/10 h-11 inline-flex w-auto min-w-full">
                {tabs.map(t => {
                  const Icon = t.icon;
                  return (
                    <TabsTrigger
                      key={t.value}
                      value={t.value}
                      className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300 text-white/60 text-xs gap-1.5 px-3 whitespace-nowrap"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{t.label}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
              <ScrollBar orientation="horizontal" className="h-1.5" />
            </ScrollArea>

            <TabsContent value="assessment">
              <FocusAssessment onComplete={() => { setHasAssessment(true); setActiveTab("dashboard"); }} />
            </TabsContent>
            <TabsContent value="dashboard">
              <DailyFocusReset />
            </TabsContent>
            <TabsContent value="sprint">
              <DeepWorkSprint />
            </TabsContent>
            <TabsContent value="refocus">
              <RefocusNow />
            </TabsContent>
            <TabsContent value="priorities">
              <CompliancePriorityBoard />
            </TabsContent>
            <TabsContent value="interruptions">
              <InterruptionTracker />
            </TabsContent>
            <TabsContent value="shutdown">
              <EndOfDayShutdown />
            </TabsContent>
            <TabsContent value="weekly">
              <WeeklyReset />
            </TabsContent>
            <TabsContent value="challenge">
              <ThirtyDayChallenge />
            </TabsContent>
            <TabsContent value="settings">
              <FocusSettings />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
