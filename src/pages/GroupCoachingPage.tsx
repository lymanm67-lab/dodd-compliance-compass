import { useState, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { GroupCoachingSessionManager } from "@/components/group-coaching/GroupCoachingSessionManager";
import { GroupCoachingSignup } from "@/components/paperwork-playbook/GroupCoachingSignup";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { Users, Calendar, Clock, Video, CheckCircle2, Award, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";
import { format, addDays } from "date-fns";

const GROUP_COACHING_TTS_SCRIPT = `Welcome to Focus OS Group Coaching. This is a premium 8-week investment program designed to guide Ohio H-C-B-S agency owners through compliance, operations, and growth. Each week features a live group session via Zoom where you'll connect with fellow providers and get direct guidance from a former H-C-B-S provider. In Demo Mode, you can explore sample sessions, see the cohort schedule, and preview what enrollment looks like. Let's walk through it together.`;

// Demo data for sample coaching sessions
function generateDemoSessions() {
  const today = new Date();
  const cohortStart = addDays(today, 7);
  
  const weekTopics = [
    "Getting Started with DODD Compliance",
    "Building Your Policy & Procedure Manual",
    "Staff Recruitment & Onboarding Best Practices",
    "EVV Setup & Documentation Standards",
    "Billing, MCO Credentialing & Revenue Cycle",
    "Incident Reporting & MUI Workflows",
    "Survey Prep & Quality Assurance",
    "Growth Planning & Sustainability"
  ];

  return weekTopics.map((topic, i) => ({
    id: `demo-session-${i + 1}`,
    cohort_name: "Spring 2026 Cohort",
    week_number: i + 1,
    session_title: topic,
    session_date: format(addDays(cohortStart, i * 7), "yyyy-MM-dd"),
    start_time: "18:00",
    end_time: "19:00",
    zoom_join_url: "https://zoom.us/j/demo-meeting",
    zoom_start_url: null,
    zoom_meeting_id: 1234567890 + i,
    zoom_password: "demo123",
    status: i === 0 ? "scheduled" : "upcoming",
    notes: null,
  }));
}

const DEMO_BENEFITS = [
  { icon: Users, text: "Weekly live group calls (8 weeks)", color: "text-primary" },
  { icon: Video, text: "Auto-generated Zoom meeting links", color: "text-blue-500" },
  { icon: CheckCircle2, text: "Direct access to former HCBS provider", color: "text-emerald-500" },
  { icon: Award, text: "Cohort accountability partners", color: "text-amber-500" },
  { icon: Star, text: "Templates & workflows reviewed live", color: "text-violet-500" },
];

export default function GroupCoachingPage() {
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
      // Auto-reset when speech ends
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
      <Helmet>
        <title>Group Coaching Sessions | FocusOS</title>
        <meta name="description" content="Join the FocusOS 8-week group coaching program for Ohio HCBS agency owners. Weekly Zoom sessions with compliance guidance." />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample coaching sessions, cohort schedules, and enrollment previews"
          onTTSClick={handleTTS}
          isTTSSpeaking={isTTSSpeaking}
        />

        {/* Demo Mode Content */}
        {isDemoMode && !isAdmin && (
          <div className="space-y-6">
            {/* Program Overview */}
            <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-violet-500/5">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/20">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">FocusOS Group Coaching Program</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      8-week live cohort • $999 investment • Weekly Zoom sessions
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  {DEMO_BENEFITS.map((benefit, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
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
                Sample Cohort Schedule ({demoSessions.length} weeks)
                <Badge variant="secondary" className="text-xs">Demo</Badge>
              </h3>
              <div className="space-y-2">
                {demoSessions.map((session, i) => (
                  <motion.div
                    key={session.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border rounded-lg p-4 bg-card hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary" className="text-xs">{session.cohort_name}</Badge>
                          <Badge variant="outline" className="text-xs">Week {session.week_number}</Badge>
                        </div>
                        <p className="font-medium mt-1.5 truncate">{session.session_title}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(session.session_date + "T00:00:00"), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            6:00 PM - 7:00 PM
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge variant="secondary" className="text-xs gap-1">
                          <Video className="h-3 w-3" />
                          Zoom
                        </Badge>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Signup form preview */}
            <GroupCoachingSignup />
          </div>
        )}

        {/* Admin view: session manager + signup below */}
        {isAdmin && (
          <div className="space-y-6">
            <GroupCoachingSessionManager />
            <Separator />
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3">Public Signup Preview</h3>
              <GroupCoachingSignup />
            </div>
          </div>
        )}

        {/* Non-admin, non-demo view: signup form */}
        {!isAdmin && !isDemoMode && <GroupCoachingSignup />}
      </motion.div>
    </div>
  );
}
