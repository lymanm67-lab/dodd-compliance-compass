import { useState, useCallback } from "react";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { motion } from "framer-motion";
import { GroupCoachingSessionManager } from "@/components/group-coaching/GroupCoachingSessionManager";
import { GroupCoachingEnrollment } from "@/components/group-coaching/GroupCoachingEnrollment";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { Users, Calendar, Clock, Video, CheckCircle2, Award, Star, Zap, GraduationCap, Rocket } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";
import { format, addDays, nextTuesday } from "date-fns";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


const GROUP_COACHING_TTS_SCRIPT = `Welcome to the Focus OS FAST Start Orientation. This is a 3-day Lunch and Learn led by Dr. Lyman Montgomery, designed to fast-track Ohio H-C-B-S agency owners through compliance, operations, and growth. Sessions run Tuesday, Thursday, and a bonus following Tuesday from 11 A-M to 12:30 P-M via live Zoom. You'll get hands-on walkthroughs, live Q and A, and accountability from Day 1.`;

// Demo data for sample coaching sessions
function generateDemoSessions() {
  const today = new Date();
  // Find the next Tuesday as cohort start
  const firstTuesday = nextTuesday(today);
  const thursday = addDays(firstTuesday, 2); // Thursday
  const bonusTuesday = addDays(firstTuesday, 7); // Following Tuesday (bonus day)

  const sessions = [
    { date: firstTuesday, label: "Day 1 (Tuesday)", topic: "Day 1: Agency Setup & DODD Compliance Foundations" },
    { date: thursday, label: "Day 2 (Thursday)", topic: "Day 2: EVV, Billing & Staffing Essentials" },
    { date: bonusTuesday, label: "Day 3 — Bonus (Tuesday)", topic: "Day 3: Go Live — Mock Audit & Optimization" },
  ];

  return sessions.map((s, i) => ({
    id: `demo-session-${i + 1}`,
    cohort_name: "Founding Members Cohort",
    week_number: i + 1,
    session_title: s.topic,
    session_date: format(s.date, "yyyy-MM-dd"),
    start_time: "11:00",
    end_time: "12:30",
    zoom_join_url: "https://zoom.us/j/demo-meeting",
    zoom_start_url: null,
    zoom_meeting_id: 1234567890 + i,
    zoom_password: "demo123",
    status: "scheduled",
    notes: null,
    day_label: s.label,
  }));
}

const DEMO_BENEFITS = [
  { icon: Zap, text: "3-Day FAST Start Lunch & Learn", color: "text-amber-500" },
  { icon: GraduationCap, text: "Led by Dr. Lyman Montgomery", color: "text-primary" },
  { icon: Clock, text: "11:00 AM – 12:30 PM daily", color: "text-emerald-500" },
  { icon: Video, text: "Live Zoom sessions", color: "text-blue-500" },
  { icon: Users, text: "Small cohort for personal attention", color: "text-violet-500" },
  { icon: Rocket, text: "Skip the learning curve", color: "text-rose-500" },
];

export default function GroupCoachingPage() {
  const { liveMode } = useLiveMode("livedemo:group-coaching");
  const { isAdmin } = useAuth();
  const { isDemoMode } = useDemo();
  const [isTTSSpeaking, setIsTTSSpeaking] = useState(false);

  const handleTTS = useCallback(() => {
    if (isSpeaking()) {
      stopSpeaking();
      setIsTTSSpeaking(false);
    } else {
      speakText(GROUP_COACHING_TTS_SCRIPT);
      setIsTTSSpeaking(true);
      const checkInterval = setInterval(() => {
        if (!isSpeaking()) {
          setIsTTSSpeaking(false);
          clearInterval(checkInterval);
        }
      }, 500);
    }
  }, []);

  const demoSessions = generateDemoSessions();

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:group-coaching" />
      </div>
      <PageSEOConfig page="groupCoaching" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample orientation sessions, the 3-day FAST Start schedule, and enrollment previews"
          onTTSClick={handleTTS}
          isTTSSpeaking={isTTSSpeaking}
        />

        {/* Demo Mode Content */}
        {isDemoMode && !isAdmin && (
          <div className="space-y-6">
            {/* Program Overview */}
            <Card className="border-primary/30 bg-gradient-to-br from-primary/5 via-violet-500/5 to-amber-500/5">
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-100 to-primary/20 dark:from-amber-900/40 dark:to-primary/20">
                    <Zap className="h-7 w-7 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-xl">⚡ FAST Start Orientation</CardTitle>
                      <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-300 dark:border-amber-700 text-xs">
                        Founding Members
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground mt-1.5">
                      3-Day Lunch & Learn with <strong className="text-foreground">Dr. Lyman Montgomery</strong> • 11:00 AM – 12:30 PM
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {DEMO_BENEFITS.map((benefit, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="flex items-center gap-2.5 text-sm"
                    >
                      <benefit.icon className={`h-4 w-4 ${benefit.color} shrink-0`} />
                      <span>{benefit.text}</span>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Demo Session Schedule */}
            <div>
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Sample FAST Start Schedule ({demoSessions.length} days)
                <Badge variant="secondary" className="text-xs">Demo</Badge>
              </h3>
              <div className="space-y-2">
                {demoSessions.map((session, i) => (
                  <motion.div
                    key={session.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="border rounded-lg p-4 bg-card hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary" className="text-xs">{session.cohort_name}</Badge>
                          <Badge variant="outline" className="text-xs">{session.day_label || `Day ${session.week_number}`}</Badge>
                        </div>
                        <p className="font-medium mt-1.5">{session.session_title}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(session.session_date + "T00:00:00"), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            11:00 AM – 12:30 PM
                          </span>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs gap-1 shrink-0">
                        <Video className="h-3 w-3" />
                        Zoom
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Enrollment form preview in demo */}
            <GroupCoachingEnrollment />
          </div>
        )}

        {/* Admin view: session manager + enrollment preview */}
        {isAdmin && (
          <div className="space-y-6">
            <GroupCoachingSessionManager />
            <Separator />
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3">Public Enrollment Preview</h3>
              <GroupCoachingEnrollment />
            </div>
          </div>
        )}

        {/* Non-admin, non-demo: enrollment form */}
        {!isAdmin && !isDemoMode && <GroupCoachingEnrollment />}
      </motion.div>
    </div>
  );
}
