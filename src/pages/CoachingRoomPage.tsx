import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  Video, Monitor, MessageSquare, CheckCircle2, Loader2,
  ExternalLink, Copy, Play, Square, BookOpen, Send, Volume2, VolumeX, CalendarIcon, Clock,
  Sparkles, Target, Users, Rocket, Shield, Megaphone, GraduationCap, Award, Lightbulb,
  ArrowLeft, Headphones, FileText, Timer, Zap
} from "lucide-react";
import { toast } from "sonner";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";
import { Helmet } from "react-helmet-async";
import { multiZoneLabel, getLocalTimezone } from "@/lib/timezone";
import { useCoachingSessionReminders } from "@/hooks/useCoachingSessionReminders";

interface SessionData {
  id: string;
  session_number: number;
  title: string;
  description: string | null;
  topics: string[] | null;
}

interface SessionNote {
  id: string;
  notes: string | null;
  coach_feedback: string | null;
  session_completed: boolean;
  zoom_meeting_url: string | null;
  page_share_code: string | null;
  updated_at: string | null;
  created_at: string | null;
}

interface EnrollmentData {
  id: string;
  client_name: string | null;
  client_email: string | null;
  program_id: string;
  coach_id: string;
}

const sessionIcons = [Target, Shield, Zap, Award, Users, Megaphone, GraduationCap, Rocket];
const topicColors = [
  "from-blue-500 to-indigo-500",
  "from-indigo-500 to-purple-500",
  "from-purple-500 to-pink-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-cyan-500 to-blue-500",
];

export default function CoachingRoomPage() {
  const { enrollmentId, sessionNum } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  useCoachingSessionReminders();
  const [loading, setLoading] = useState(true);
  const [enrollment, setEnrollment] = useState<EnrollmentData | null>(null);
  const [session, setSession] = useState<SessionData | null>(null);
  const [sessionNote, setSessionNote] = useState<SessionNote | null>(null);
  const [coachFeedback, setCoachFeedback] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [generatingZoom, setGeneratingZoom] = useState(false);
  const [zoomDialogOpen, setZoomDialogOpen] = useState(false);
  const [zoomSubject, setZoomSubject] = useState("");
  const [zoomDate, setZoomDate] = useState<Date>();
  const [zoomTime, setZoomTime] = useState("10:00");
  const [zoomDuration, setZoomDuration] = useState(60);
  const [isCoach, setIsCoach] = useState(false);
  const [shareActive, setShareActive] = useState(false);
  const [shareCode, setShareCode] = useState("");

  const sessionCoachingNotes: Record<string, string> = {
    "s1-t0": "Walk the client through the Command Center dashboard. Show how each widget connects to a different module. Emphasize this is their daily starting point.",
    "s1-t1": "Guide them step-by-step through the Agency Setup Wizard. Ensure they select the correct provider type — this affects everything downstream.",
    "s1-t2": "Explain the difference between provider types (Residential, Day Services, Vocational, etc.) and how the platform adapts based on their selection.",
    "s1-t3": "Open the First 30 Days roadmap together. Highlight the first week's milestones and set expectations for pacing.",
    "s1-t4": "Tour the full sidebar navigation. Show START → LEARN → SUSTAIN → EXIT lifecycle. Point out where key tools live.",
    "s1-t5": "📋 Session Recap: Reviewed Command Center, completed Agency Setup Wizard, and explored platform navigation.\n\n📝 Homework for Next Session:\n• Complete the Agency Setup Wizard if not finished\n• Explore every section of the Command Center dashboard\n• Write down 3 questions about the platform\n\n🔮 Next Week Preview — Session 2: Compliance Essentials\nWe'll dive into Ohio Administrative Code requirements, set up your Document Vault, and configure your Compliance Calendar with key deadlines.",
    "s2-t3": "📋 Session Recap: Covered OAC requirements, document management, and compliance calendar setup.\n\n📝 Homework for Next Session:\n• Upload 3 key documents to the Document Vault\n• Set your first compliance deadline in the calendar\n• Review your provider-type-specific OAC rules\n\n🔮 Next Week Preview — Session 3: Operations Setup\nWe'll set up your EVV system, add staff members, and create your first billing claim.",
    "s3-t3": "📋 Session Recap: Configured EVV system, added staff profiles, and created test billing claims.\n\n📝 Homework for Next Session:\n• Add at least 2 staff members with complete profiles\n• Create a test billing claim with correct service codes\n• Review EVV clock-in/clock-out procedures\n\n🔮 Next Week Preview — Session 4: Credentialing & MCO Contracts\nWe'll build your budget projections, review the Survival Index, and explore MCO contract opportunities.",
    "s4-t3": "📋 Session Recap: Built budget projections, analyzed Survival Index, and reviewed funding readiness.\n\n📝 Homework for Next Session:\n• Complete budget projections with realistic numbers\n• Research one MCO contract opportunity in your area\n• Calculate your operating reserve target\n\n🔮 Next Week Preview — Session 5: Client Acquisition\nWe'll launch your first marketing campaign, set up your lead pipeline, and identify referral sources.",
    "s5-t2": "📋 Session Recap: Created marketing campaigns, configured lead pipeline, and mapped referral sources.\n\n📝 Homework for Next Session:\n• Draft your first outreach message\n• Identify 5 potential referral sources in your area\n• Set up at least one lead tracking workflow\n\n🔮 Next Week Preview — Session 6: Marketing Execution\nWe'll build staff training modules, set up certification tracking, and create credential alerts.",
    "s6-t2": "📋 Session Recap: Built training modules and configured certification tracking with alerts.\n\n📝 Homework for Next Session:\n• Build one complete training module for staff\n• Verify all staff certifications are current and uploaded\n• Set expiration alerts for any credentials expiring within 90 days\n\n🔮 Next Week Preview — Session 7: Intake & Conversion\nWe'll run a mock audit scan, review your compliance score, and address top findings before launch.",
    "s7-t2": "📋 Session Recap: Completed mock audit scan, reviewed compliance score, and created action items.\n\n📝 Homework for Next Session:\n• Resolve your top 3 audit findings\n• Achieve 80%+ compliance score\n• Prepare your launch day checklist\n\n🔮 Next Week Preview — Session 8: Launch Day 🚀\nWe'll celebrate your progress, review everything you've built, and create your 90-day post-launch action plan!",
    "s8-t3": "📋 Session Recap: Celebrated your journey, reviewed all accomplishments, and built your 90-day plan.\n\n📝 Final Homework:\n• Execute your 90-day post-launch action plan\n• Schedule a 30-day check-in to review progress\n• Join the Community Directory for ongoing peer support\n\n🎓 Congratulations! You've completed the Agency Launch Accelerator! Your coach is available for follow-up sessions as needed.",
  };
  const [narrating, setNarrating] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  const roomGuideSteps = [
    { step: 1, title: "Generate Zoom Link", desc: "Click \"Generate Zoom Link\" button above. Fill in the date, time, and duration. The link is automatically emailed to your client with dual-timezone details (EST/CST).", icon: Video, color: "text-blue-400", gradient: "from-blue-500/20 to-indigo-500/20" },
    { step: 2, title: "Join Zoom Call", desc: "Once generated, click \"Join Zoom Call\" to enter the meeting. Your client receives the same link via email and can join from there.", icon: ExternalLink, color: "text-cyan-400", gradient: "from-cyan-500/20 to-blue-500/20" },
    { step: 3, title: "Share Your Screen", desc: "Click \"Share Screen\" to broadcast your FocusOS walkthrough to the client. Copy the share link so they can follow along in real-time.", icon: Monitor, color: "text-purple-400", gradient: "from-purple-500/20 to-pink-500/20" },
    { step: 4, title: "Cover Session Topics", desc: "Use the \"Session Content\" tab below. Click each topic to expand coaching notes. Pace yourself using the time badges — aim for ~1 hour total.", icon: BookOpen, color: "text-emerald-400", gradient: "from-emerald-500/20 to-teal-500/20" },
    { step: 5, title: "Take Notes & Give Feedback", desc: "Switch to \"Notes & Feedback\" tab. Write coaching observations and feedback. Your client can also add their own notes — both save automatically.", icon: MessageSquare, color: "text-amber-400", gradient: "from-amber-500/20 to-orange-500/20" },
    { step: 6, title: "Assign Homework", desc: "Before ending, expand the last topic (Recap & Homework). Review the session summary, assign homework items, and preview what's coming in the next session.", icon: FileText, color: "text-pink-400", gradient: "from-pink-500/20 to-rose-500/20" },
    { step: 7, title: "Mark Session Complete", desc: "Click \"Mark Complete\" to finalize. This updates the client's progress, unlocks the next session, and records the completion in the Review Room.", icon: CheckCircle2, color: "text-green-400", gradient: "from-green-500/20 to-emerald-500/20" },
  ];

  const coachingRoomScript = `Here's your step-by-step guide for going live with your coaching session. Step 1: Generate a Zoom Link. Click the Generate Zoom Link button at the top. Fill in the date, time, and duration. The link is automatically emailed to your client with both EST and CST times. Step 2: Join Zoom Call. Once the link is generated, click Join Zoom Call to enter the meeting. Your client gets the same link by email. Step 3: Share Your Screen. Click Share Screen to broadcast your FocusOS walkthrough. Copy the share link so your client can follow along in real-time. Step 4: Cover the Session Topics. Use the Session Content tab below. Click each topic to expand the coaching notes. Pace yourself using the time badges — aim for about one hour total. Step 5: Take Notes and Give Feedback. Switch to the Notes and Feedback tab. Write your coaching observations. Your client can add their own notes too — both save automatically. Step 6: Assign Homework. Before ending, expand the last topic for the Recap and Homework section. Review the summary, assign homework, and preview what's coming next session. Step 7: Mark Session Complete. Click Mark Complete to finalize. This updates the client's progress, unlocks the next session, and records everything in the Review Room. That's it — you're ready to go live!`;

  const toggleNarration = () => {
    setShowGuide(true);
    if (narrating || isSpeaking()) {
      stopSpeaking();
      setNarrating(false);
    } else {
      setNarrating(true);
      speakText(coachingRoomScript);
      const checkInterval = setInterval(() => {
        if (!isSpeaking()) {
          setNarrating(false);
          clearInterval(checkInterval);
        }
      }, 500);
    }
  };

  useEffect(() => {
    if (user && enrollmentId && sessionNum) loadRoom();
  }, [user, enrollmentId, sessionNum]);

  async function loadRoom() {
    try {
      const { data: enrollData } = await supabase
        .from("coaching_enrollments")
        .select("*")
        .eq("id", enrollmentId)
        .single();

      if (!enrollData) {
        toast.error("Enrollment not found");
        navigate("/coaching-portal");
        return;
      }
      setEnrollment(enrollData as EnrollmentData);
      setIsCoach(enrollData.coach_id === user!.id);

      const { data: sessData } = await supabase
        .from("coaching_sessions")
        .select("*")
        .eq("program_id", enrollData.program_id)
        .eq("session_number", parseInt(sessionNum!))
        .single();

      if (!sessData) {
        toast.error("Session not found");
        return;
      }
      setSession(sessData as SessionData);

      let { data: noteData } = await supabase
        .from("coaching_session_notes")
        .select("*")
        .eq("enrollment_id", enrollmentId)
        .eq("session_id", sessData.id)
        .single();

      if (!noteData) {
        const { data: newNote } = await supabase
          .from("coaching_session_notes")
          .insert({
            enrollment_id: enrollmentId,
            session_id: sessData.id,
            session_completed: false,
          })
          .select()
          .single();
        noteData = newNote;
      }

      if (noteData) {
        setSessionNote(noteData as SessionNote);
        setCoachFeedback((noteData as any).coach_feedback || "");
        setClientNotes((noteData as any).notes || "");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function openZoomDialog() {
    setZoomSubject(`Coaching: Session ${sessionNum} - ${session?.title || ""}`);
    setZoomDate(new Date());
    setZoomTime("10:00");
    setZoomDuration(60);
    setZoomDialogOpen(true);
  }

  async function generateZoomLink() {
    if (!zoomDate || !zoomSubject.trim()) {
      toast.error("Please fill in the subject and select a date.");
      return;
    }
    setGeneratingZoom(true);
    try {
      const [hours, minutes] = zoomTime.split(":").map(Number);
      const startDate = new Date(zoomDate);
      startDate.setHours(hours, minutes, 0, 0);

      const { data, error } = await supabase.functions.invoke("create-zoom-meeting", {
        body: {
          topic: zoomSubject,
          start_time: startDate.toISOString(),
          duration: zoomDuration,
          agenda: `Coaching session with ${enrollment?.client_name || "client"}`,
        },
      });

      if (error) throw error;

      const zoomUrl = data?.join_url || data?.joinUrl;
      if (!zoomUrl) throw new Error("No Zoom link returned");

      await supabase
        .from("coaching_session_notes")
        .update({ zoom_meeting_url: zoomUrl })
        .eq("id", sessionNote?.id);

      setSessionNote(prev => prev ? { ...prev, zoom_meeting_url: zoomUrl } : null);
      setZoomDialogOpen(false);
      toast.success("Zoom meeting created!");

      // Auto-send Zoom link email to client with EST/CST times
      if (enrollment?.client_email && enrollment?.client_name) {
        try {
          const [h, m] = zoomTime.split(":").map(Number);
          const estHour = h;
          const cstHour = h - 1 < 0 ? 23 : h - 1; // CST is 1 hour behind EST
          const formatTime = (hour: number, min: number) => {
            const period = hour >= 12 ? "PM" : "AM";
            const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
            return `${displayHour}:${min.toString().padStart(2, "0")} ${period}`;
          };
          const estTime = `${formatTime(estHour, m)} EST`;
          const cstTime = `${formatTime(cstHour, m)} CST`;

          await supabase.functions.invoke("send-coaching-reminder", {
            body: {
              client_email: enrollment.client_email,
              client_name: enrollment.client_name,
              zoom_url: zoomUrl,
              session_time_est: estTime,
              session_time_cst: cstTime,
              session_title: session?.title || "",
              session_number: parseInt(sessionNum || "1"),
            },
          });
          toast.success(`Zoom link emailed to ${enrollment.client_name}!`);
        } catch (emailErr) {
          console.error("Failed to email zoom link:", emailErr);
          toast.error("Zoom created but failed to email the link to client.");
        }
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to create Zoom meeting. Check Zoom integration.");
    } finally {
      setGeneratingZoom(false);
    }
  }

  async function saveNotes() {
    if (!sessionNote) return;
    setSaving(true);
    try {
      const updates: any = {};
      if (isCoach) {
        updates.coach_feedback = coachFeedback;
      } else {
        updates.notes = clientNotes;
      }

      await supabase
        .from("coaching_session_notes")
        .update(updates)
        .eq("id", sessionNote.id);

      toast.success("Notes saved!");
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function markComplete() {
    if (!sessionNote) return;
    setSaving(true);
    try {
      await supabase
        .from("coaching_session_notes")
        .update({
          session_completed: true,
          completed_at: new Date().toISOString(),
          coach_feedback: coachFeedback,
        })
        .eq("id", sessionNote.id);

      setSessionNote(prev => prev ? { ...prev, session_completed: true } : null);
      toast.success("Session marked complete! 🎉");
    } catch {
      toast.error("Failed to update");
    } finally {
      setSaving(false);
    }
  }

  async function startScreenShare() {
    try {
      const code = `COACH-${Date.now().toString(36).toUpperCase()}`;

      const { error } = await supabase.from("page_share_sessions").insert({
        share_code: code,
        presenter_user_id: user!.id,
        current_path: "/coaching-portal",
        is_active: true,
      });

      if (error) throw error;

      await supabase
        .from("coaching_session_notes")
        .update({ page_share_code: code })
        .eq("id", sessionNote?.id);

      setShareCode(code);
      setShareActive(true);
      setSessionNote(prev => prev ? { ...prev, page_share_code: code } : null);
      toast.success(`Screen share started! Code: ${code}`);
    } catch (err: any) {
      toast.error("Failed to start screen share");
    }
  }

  async function stopScreenShare() {
    try {
      await supabase
        .from("page_share_sessions")
        .update({ is_active: false })
        .eq("share_code", shareCode);
      setShareActive(false);
      toast.success("Screen share stopped");
    } catch {
      toast.error("Failed to stop");
    }
  }

  function copyShareLink() {
    const code = sessionNote?.page_share_code || shareCode;
    const url = `${window.location.origin}/join-page-share/${code}`;
    navigator.clipboard.writeText(url);
    toast.success("Share link copied!");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session || !enrollment) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <p className="text-muted-foreground">Session not found.</p>
      </div>
    );
  }

  const SessionIcon = sessionIcons[(session.session_number - 1) % sessionIcons.length];
  const progressPct = session.session_number ? Math.round((session.session_number / 8) * 100) : 0;

  return (
    <>
      <Helmet>
        <title>Session {sessionNum}: {session.title} | Coaching Room</title>
      </Helmet>
      <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">

        {/* ─── Hero Header ─── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 md:p-8 text-white">
          {/* Decorative circles */}
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/10 blur-xl" />

          {/* Top row: nav buttons */}
          <div className="relative flex flex-wrap items-center gap-2 mb-5">
            <Button
              size="sm"
              variant="secondary"
              className="gap-1.5 bg-white/15 hover:bg-white/25 text-white border-0 backdrop-blur-sm"
              onClick={toggleNarration}
            >
              {narrating ? <VolumeX className="h-3.5 w-3.5" /> : <Headphones className="h-3.5 w-3.5" />}
              How to Use
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="gap-1.5 bg-white/15 hover:bg-white/25 text-white border-0 backdrop-blur-sm"
              onClick={() => navigate(`/coaching-review/${enrollmentId}`)}
            >
              <FileText className="h-3.5 w-3.5" /> Review Room
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="gap-1.5 bg-white/15 hover:bg-white/25 text-white border-0 backdrop-blur-sm"
              onClick={() => navigate(isCoach ? "/coaching-manager" : "/coaching-portal")}
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to {isCoach ? "Manager" : "Portal"}
            </Button>

            {/* Action buttons on the right */}
            <div className="flex gap-2 ml-auto flex-wrap">
              <Button
                size="sm"
                onClick={() => {
                  if (sessionNote?.zoom_meeting_url) {
                    window.open(sessionNote.zoom_meeting_url, "_blank");
                  } else if (isCoach) {
                    openZoomDialog();
                  } else {
                    toast.info("Your coach hasn't started the live session yet.");
                  }
                }}
                className="gap-1.5 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white border-0 shadow-lg animate-pulse"
              >
                <Video className="h-3.5 w-3.5" /> Enter Live Coaching Now
              </Button>

              {sessionNote?.zoom_meeting_url ? (
                <Button
                  size="sm"
                  onClick={() => window.open(sessionNote.zoom_meeting_url!, "_blank")}
                  className="gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white border-0"
                >
                  <Video className="h-3.5 w-3.5" /> Join Zoom <ExternalLink className="h-3 w-3" />
                </Button>
              ) : isCoach ? (
                <Button size="sm" onClick={openZoomDialog} className="gap-1.5 bg-blue-500 hover:bg-blue-400 text-white border-0">
                  <Video className="h-3.5 w-3.5" /> Generate Zoom Link
                </Button>
              ) : null}


              {isCoach && (
                shareActive ? (
                  <>
                    <Button size="sm" onClick={stopScreenShare} className="gap-1.5 bg-red-500 hover:bg-red-600 text-white border-0">
                      <Square className="h-3.5 w-3.5" /> Stop Sharing
                    </Button>
                    <Button size="sm" onClick={copyShareLink} className="gap-1.5 bg-white/15 hover:bg-white/25 text-white border-0">
                      <Copy className="h-3.5 w-3.5" /> Copy Link
                    </Button>
                  </>
                ) : (
                  <Button size="sm" onClick={startScreenShare} className="gap-1.5 bg-purple-500 hover:bg-purple-400 text-white border-0">
                    <Monitor className="h-3.5 w-3.5" /> Share Screen
                  </Button>
                )
              )}

              {!isCoach && sessionNote?.page_share_code && (
                <Button
                  size="sm"
                  onClick={() => navigate(`/join-page-share/${sessionNote.page_share_code}`)}
                  className="gap-1.5 bg-purple-500 hover:bg-purple-400 text-white border-0"
                >
                  <Monitor className="h-3.5 w-3.5" /> Join Coach's Screen
                </Button>
              )}

              {isCoach && !sessionNote?.session_completed && (
                <Button size="sm" onClick={markComplete} disabled={saving} className="gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white border-0">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark Complete
                </Button>
              )}
            </div>
          </div>

          {/* Session title area */}
          <div className="relative flex items-start gap-4">
            <div className="hidden sm:flex w-14 h-14 rounded-xl bg-white/20 backdrop-blur-sm items-center justify-center flex-shrink-0">
              <SessionIcon className="h-7 w-7 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">
                  Session {session.session_number}
                </Badge>
                {sessionNote?.session_completed && (
                  <Badge className="bg-emerald-400/30 text-emerald-100 border-0">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> Complete
                  </Badge>
                )}
                <Badge className={cn(
                  "border-0 backdrop-blur-sm",
                  isCoach ? "bg-amber-400/30 text-amber-100" : "bg-cyan-400/30 text-cyan-100"
                )}>
                  {isCoach ? "🎓 Coach View" : "📚 Client View"}
                </Badge>
                {/* Live status indicator */}
                <Badge
                  className={cn(
                    "border-0 backdrop-blur-sm gap-1.5 flex items-center",
                    sessionNote?.zoom_meeting_url
                      ? "bg-emerald-400/30 text-emerald-100"
                      : "bg-white/15 text-white/80"
                  )}
                  title={
                    sessionNote?.updated_at
                      ? `Last started: ${new Date(sessionNote.updated_at).toLocaleString()}`
                      : "No session activity yet"
                  }
                >
                  <span className="relative flex h-2 w-2">
                    {sessionNote?.zoom_meeting_url && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                    )}
                    <span
                      className={cn(
                        "relative inline-flex rounded-full h-2 w-2",
                        sessionNote?.zoom_meeting_url ? "bg-emerald-300" : "bg-white/50"
                      )}
                    />
                  </span>
                  {sessionNote?.zoom_meeting_url ? "Zoom Live" : "Zoom Not Set"}
                  {sessionNote?.updated_at && (
                    <span className="text-[10px] opacity-80 ml-1 hidden sm:inline">
                      · started {(() => {
                        const diff = Date.now() - new Date(sessionNote.updated_at!).getTime();
                        const mins = Math.floor(diff / 60000);
                        if (mins < 1) return "just now";
                        if (mins < 60) return `${mins}m ago`;
                        const hrs = Math.floor(mins / 60);
                        if (hrs < 24) return `${hrs}h ago`;
                        const days = Math.floor(hrs / 24);
                        return `${days}d ago`;
                      })()}
                    </span>
                  )}
                </Badge>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{session.title}</h1>
              <p className="text-blue-100 text-sm mt-1">
                {isCoach ? (
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" /> Client: {enrollment.client_name}
                  </span>
                ) : "Your coaching session"}
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative mt-5">
            <div className="flex items-center justify-between text-xs text-blue-200 mb-1.5">
              <span>Program Progress</span>
              <span>{progressPct}% — Session {session.session_number} of 8</span>
            </div>
            <div className="h-2 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* ─── Going Live Step-by-Step Guide ─── */}
        {showGuide && (
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 via-background to-indigo-500/5 shadow-lg">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <Rocket className="h-5 w-5 text-primary" />
                  Going Live — Step-by-Step
                </h3>
                <Button variant="ghost" size="sm" onClick={() => { setShowGuide(false); stopSpeaking(); setNarrating(false); }}>
                  ✕
                </Button>
              </div>
              <div className="space-y-2">
                {roomGuideSteps.map((step) => {
                  const StepIcon = step.icon;
                  return (
                    <div key={step.step} className="flex items-start gap-3 p-3 rounded-xl bg-card border border-border/50 hover:shadow-md transition-shadow group">
                      <div className={cn("w-9 h-9 rounded-full bg-gradient-to-br flex items-center justify-center flex-shrink-0 relative", step.gradient)}>
                        <span className="text-xs font-bold text-foreground">{step.step}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <StepIcon className={cn("h-4 w-4 flex-shrink-0", step.color)} />
                          <p className="font-medium text-sm">{step.title}</p>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center italic">
                💡 Tip: Click "How to Use" again to hear these steps narrated aloud
              </p>
            </CardContent>
          </Card>
        )}

        {/* ─── Quick Stats ─── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-500/5 to-transparent">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Topics</p>
                <p className="text-lg font-bold">{session.topics?.length || 0}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-500/5 to-transparent">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Timer className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Duration</p>
                <p className="text-lg font-bold">1 Hour</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500 bg-gradient-to-br from-amber-500/5 to-transparent">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-lg font-bold">{sessionNote?.session_completed ? "Done" : "Live"}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-500/5 to-transparent">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Zap className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Per Topic</p>
                <p className="text-lg font-bold">~{session.topics?.length ? Math.round(60 / session.topics.length) : 0}m</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ─── Main Tabs ─── */}
        <Tabs defaultValue="session" className="space-y-4">
          <TabsList className="bg-muted/50 p-1 h-auto">
            <TabsTrigger value="session" className="gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white">
              <BookOpen className="h-4 w-4" /> Session Content
            </TabsTrigger>
            <TabsTrigger value="notes" className="gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white">
              <MessageSquare className="h-4 w-4" /> Notes & Feedback
            </TabsTrigger>
          </TabsList>

          <TabsContent value="session" className="space-y-4">
            {session.description && (
              <Card className="bg-gradient-to-br from-indigo-500/5 via-background to-blue-500/5 border-indigo-500/20">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <FileText className="h-4 w-4 text-indigo-500" />
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{session.description}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {session.topics && session.topics.length > 0 && (
              <Card className="shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" />
                      Topics to Cover
                    </span>
                    <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0 text-xs font-normal gap-1">
                      <Timer className="h-3 w-3" /> 1 hour session
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="multiple" className="space-y-2">
                    {session.topics.map((topic, i) => {
                      const noteKey = `s${session.session_number}-t${i}`;
                      const coachNote = sessionCoachingNotes[noteKey] || "Coaching note for this topic will appear here. Use the Notes & Feedback tab to add session-specific guidance.";
                      const timeAlloc = session.topics ? `~${Math.round(60 / session.topics.length)} min` : "";
                      const colorClass = topicColors[i % topicColors.length];
                      return (
                        <AccordionItem key={i} value={`topic-${i}`} className="border rounded-xl px-4 hover:shadow-md transition-shadow">
                          <AccordionTrigger className="text-sm hover:no-underline py-3">
                            <div className="flex items-center gap-3">
                              <span className={cn("flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br text-white flex items-center justify-center text-xs font-bold", colorClass)}>
                                {i + 1}
                              </span>
                              <span className="text-left font-medium">{topic}</span>
                              <Badge variant="outline" className="text-xs ml-auto mr-2 gap-1">
                                <Clock className="h-3 w-3" /> {timeAlloc}
                              </Badge>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="pb-4 pt-0 pl-10">
                            <div className="bg-gradient-to-br from-muted/80 to-muted/40 rounded-lg p-4 text-sm text-muted-foreground border border-border/50">
                              <p className="font-medium text-foreground text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                                Coaching Note
                              </p>
                              {coachNote.split("\n").map((line, li) => {
                                const trimmed = line.trim();
                                if (!trimmed) return <br key={li} />;
                                const isBoldLine = /^(📋|📝|🔮|🎓)/.test(trimmed);
                                return (
                                  <p key={li} className={isBoldLine ? "font-bold text-foreground mt-2" : ""}>
                                    {trimmed}
                                  </p>
                                );
                              })}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="notes" className="space-y-4">
            {/* Coach Feedback */}
            <Card className="border-l-4 border-l-purple-500 shadow-md">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <MessageSquare className="h-4 w-4 text-purple-500" />
                  </div>
                  {isCoach ? "Your Feedback to Client" : "Coach Feedback"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isCoach ? (
                  <div className="space-y-3">
                    <Textarea
                      value={coachFeedback}
                      onChange={(e) => setCoachFeedback(e.target.value)}
                      placeholder="Write feedback, action items, or encouragement for your client..."
                      className="min-h-[120px] border-purple-500/20 focus-visible:ring-purple-500/30"
                    />
                    <Button onClick={saveNotes} disabled={saving} size="sm" className="gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700">
                      {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      Save Feedback
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-lg bg-gradient-to-br from-purple-500/5 to-indigo-500/5 p-4 border border-purple-500/10">
                    {sessionNote?.coach_feedback ? (
                      <p className="text-sm whitespace-pre-wrap">{sessionNote.coach_feedback}</p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" /> No feedback yet. Your coach will add notes during or after the session.
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Client Notes */}
            <Card className="border-l-4 border-l-emerald-500 shadow-md">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <BookOpen className="h-4 w-4 text-emerald-500" />
                  </div>
                  {isCoach ? "Client's Notes" : "Your Session Notes"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!isCoach ? (
                  <div className="space-y-3">
                    <Textarea
                      value={clientNotes}
                      onChange={(e) => setClientNotes(e.target.value)}
                      placeholder="Take notes during your session, jot down key takeaways..."
                      className="min-h-[120px] border-emerald-500/20 focus-visible:ring-emerald-500/30"
                    />
                    <Button onClick={saveNotes} disabled={saving} size="sm" variant="outline" className="gap-2 border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/5">
                      {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      Save Notes
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-lg bg-gradient-to-br from-emerald-500/5 to-teal-500/5 p-4 border border-emerald-500/10">
                    {sessionNote?.notes ? (
                      <p className="text-sm whitespace-pre-wrap">{sessionNote.notes}</p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic flex items-center gap-2">
                        <BookOpen className="h-4 w-4" /> Client hasn't added notes yet.
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Zoom Scheduling Dialog */}
      <Dialog open={zoomDialogOpen} onOpenChange={setZoomDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Video className="h-4 w-4 text-blue-500" />
              </div>
              Schedule Zoom Meeting
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Subject</Label>
              <Input value={zoomSubject} onChange={e => setZoomSubject(e.target.value)} placeholder="Coaching session topic" />
            </div>
            <div>
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !zoomDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {zoomDate ? format(zoomDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={zoomDate}
                    onSelect={setZoomDate}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Time</Label>
                <Input type="time" value={zoomTime} onChange={e => setZoomTime(e.target.value)} />
              </div>
              <div>
                <Label>Duration (min)</Label>
                <Input type="number" value={zoomDuration} onChange={e => setZoomDuration(Number(e.target.value))} min={15} max={180} step={15} />
              </div>
            </div>
            {zoomDate && zoomTime && (() => {
              const [h, m] = zoomTime.split(":").map(Number);
              const preview = new Date(zoomDate);
              preview.setHours(h || 0, m || 0, 0, 0);
              const z = multiZoneLabel(preview);
              return (
                <div className="rounded-md border bg-muted/40 px-3 py-2 text-xs space-y-0.5">
                  <div className="font-medium text-foreground">
                    Your time ({getLocalTimezone()}): <span className="tabular-nums">{z.local}</span>
                  </div>
                  <div className="text-muted-foreground tabular-nums">
                    EST {z.est} · CST {z.cst}
                  </div>
                </div>
              );
            })()}
            <Button onClick={generateZoomLink} disabled={generatingZoom} className="w-full gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              {generatingZoom ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
              Create Zoom Meeting
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
