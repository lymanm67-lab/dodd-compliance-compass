import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookOpen, CheckCircle2, Circle, ClipboardList, FileText, GraduationCap, Loader2, Lock, Trophy, Video, Rocket, Target, Sparkles, Download, MessageSquare, Calendar, Star, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getCoachingTopicRoute } from "@/lib/coachingTopicRoutes";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";

interface Session {
  id: string;
  session_number: number;
  title: string;
  description: string | null;
  topics: string[];
  pdf_filename: string | null;
}

interface Homework {
  id: string;
  session_id: string;
  title: string;
  description: string | null;
  sort_order: number;
}

interface HomeworkProgress {
  homework_id: string;
  completed: boolean;
  notes: string | null;
}

interface SessionCompletion {
  session_id: string;
  session_completed: boolean | null;
}

interface Enrollment {
  id: string;
  program_id: string;
  current_session: number;
  status: string;
  client_name: string | null;
  enrolled_at: string | null;
}

export default function CoachingPortalPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [progress, setProgress] = useState<HomeworkProgress[]>([]);
  const [completedSessions, setCompletedSessions] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function tryAutoLink() {
    if (!user?.email) return null;
    
    // Find enrollment by email with placeholder user_id
    const { data: pendingEnrollment } = await supabase
      .from("coaching_enrollments")
      .select("*")
      .eq("client_email", user.email)
      .eq("client_user_id", "00000000-0000-0000-0000-000000000000")
      .eq("status", "active")
      .limit(1)
      .single();

    if (pendingEnrollment) {
      // Link enrollment to this user
      await supabase
        .from("coaching_enrollments")
        .update({ client_user_id: user.id })
        .eq("id", pendingEnrollment.id);
      
      return { ...pendingEnrollment, client_user_id: user.id } as Enrollment;
    }
    return null;
  }

  async function loadData() {
    try {
      // First try direct match by user_id (as client)
      let { data: enrollData } = await supabase
        .from("coaching_enrollments")
        .select("*")
        .eq("client_user_id", user!.id)
        .eq("status", "active")
        .limit(1)
        .single();

      // If not found, try auto-link by email
      if (!enrollData) {
        const linked = await tryAutoLink();
        enrollData = linked as any;
      }

      // If still not found, check if user is the coach — show full program access
      if (!enrollData) {
        const { data: coachEnroll } = await supabase
          .from("coaching_enrollments")
          .select("*")
          .eq("coach_id", user!.id)
          .eq("status", "active")
          .limit(1)
          .single();

        if (coachEnroll) {
          // Create a virtual enrollment for coach view with all sessions unlocked
          enrollData = {
            ...coachEnroll,
            client_user_id: user!.id,
            client_name: "Coach View",
            current_session: 99, // unlock all sessions for coach
          } as any;
        }
      }

      if (!enrollData) {
        setLoading(false);
        return;
      }
      setEnrollment(enrollData as Enrollment);

      // Get sessions & homework
      const [sessRes, hwRes, progRes, sessionNotesRes] = await Promise.all([
        supabase.from("coaching_sessions").select("*").eq("program_id", enrollData.program_id).order("session_number"),
        supabase.from("coaching_homework").select("*").order("sort_order"),
        supabase.from("coaching_homework_progress").select("*").eq("enrollment_id", enrollData.id),
        supabase.from("coaching_session_notes").select("session_id, session_completed").eq("enrollment_id", enrollData.id),
      ]);

      const sessionData = (sessRes.data || []) as Session[];
      setSessions(sessionData);
      setHomework((hwRes.data || []) as Homework[]);
      const sessionNumberById = new Map(sessionData.map(session => [session.id, session.session_number]));
      setCompletedSessions(
        ((sessionNotesRes.data || []) as SessionCompletion[]).reduce<Record<number, boolean>>((acc, note) => {
          const sessionNumber = sessionNumberById.get(note.session_id);
          if (sessionNumber) acc[sessionNumber] = note.session_completed === true;
          return acc;
        }, {})
      );
      
      const progData = (progRes.data || []) as HomeworkProgress[];
      setProgress(progData);
      
      const noteMap: Record<string, string> = {};
      progData.forEach(p => { if (p.notes) noteMap[p.homework_id] = p.notes; });
      setNotes(noteMap);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function toggleHomework(homeworkId: string, completed: boolean) {
    if (!enrollment) return;
    setSavingId(homeworkId);
    try {
      const existing = progress.find(p => p.homework_id === homeworkId);
      if (existing) {
        await supabase
          .from("coaching_homework_progress")
          .update({ completed, completed_at: completed ? new Date().toISOString() : null, notes: notes[homeworkId] || null })
          .eq("enrollment_id", enrollment.id)
          .eq("homework_id", homeworkId);
      } else {
        await supabase.from("coaching_homework_progress").insert({
          enrollment_id: enrollment.id,
          homework_id: homeworkId,
          completed,
          completed_at: completed ? new Date().toISOString() : null,
          notes: notes[homeworkId] || null,
        });
      }
      setProgress(prev => {
        const idx = prev.findIndex(p => p.homework_id === homeworkId);
        const updated = { homework_id: homeworkId, completed, notes: notes[homeworkId] || null };
        return idx >= 0 ? prev.map((p, i) => i === idx ? updated : p) : [...prev, updated];
      });
      toast.success(completed ? "Homework completed! 🎉" : "Marked as incomplete");
    } catch {
      toast.error("Failed to save");
    } finally {
      setSavingId(null);
    }
  }

  async function saveNotes(homeworkId: string) {
    if (!enrollment) return;
    setSavingId(homeworkId);
    try {
      const existing = progress.find(p => p.homework_id === homeworkId);
      if (existing) {
        await supabase
          .from("coaching_homework_progress")
          .update({ notes: notes[homeworkId] || null })
          .eq("enrollment_id", enrollment.id)
          .eq("homework_id", homeworkId);
      } else {
        await supabase.from("coaching_homework_progress").insert({
          enrollment_id: enrollment.id,
          homework_id: homeworkId,
          completed: false,
          notes: notes[homeworkId] || null,
        });
      }
      toast.success("Notes saved");
    } catch {
      toast.error("Failed to save notes");
    } finally {
      setSavingId(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!enrollment) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground" />
            <h2 className="text-xl font-semibold">No Active Coaching Program</h2>
            <p className="text-muted-foreground text-sm">
              You don't have an active coaching enrollment. Contact your coach for an invite link.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate which sessions are unlocked (weekly drip from enrollment date)
  const enrolledAt = enrollment.enrolled_at ? new Date(enrollment.enrolled_at) : new Date();
  const weeksSinceEnrollment = Math.floor((Date.now() - enrolledAt.getTime()) / (7 * 24 * 60 * 60 * 1000));
  const unlockedSessions = Math.min(weeksSinceEnrollment + 1, sessions.length);

  const totalHw = homework.filter(h => {
    const session = sessions.find(s => s.id === h.session_id);
    return session && session.session_number <= unlockedSessions;
  }).length;
  const completedHw = progress.filter(p => p.completed).length;
  const progressPct = totalHw > 0 ? Math.round((completedHw / totalHw) * 100) : 0;

  const getSessionHomework = (sessionId: string) => homework.filter(h => h.session_id === sessionId);
  const isHwCompleted = (hwId: string) => progress.find(p => p.homework_id === hwId)?.completed || false;
  const getSessionProgress = (sessionId: string) => {
    const sessionHw = getSessionHomework(sessionId);
    if (sessionHw.length === 0) return 0;
    const done = sessionHw.filter(h => isHwCompleted(h.id)).length;
    return Math.round((done / sessionHw.length) * 100);
  };

  const getSessionIcon = (num: number) => {
    const icons = [Target, BookOpen, FileText, Star, Rocket, Sparkles, MessageSquare, Trophy];
    const Icon = icons[(num - 1) % icons.length];
    return Icon;
  };

  const sessionColors = [
    "from-blue-500 to-indigo-500",
    "from-indigo-500 to-purple-500",
    "from-purple-500 to-pink-500",
    "from-pink-500 to-rose-500",
    "from-teal-500 to-cyan-500",
    "from-amber-500 to-orange-500",
    "from-green-500 to-emerald-500",
    "from-red-500 to-pink-500",
  ];

  return (
    <>
      <Helmet>
        <title>Coaching Portal | FocusOS</title>
      </Helmet>
      <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 text-white shadow-lg">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA4KSIvPjwvc3ZnPg==')] opacity-60" />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-inner">
                  <GraduationCap className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">🚀 Agency Launch Accelerator</h1>
                  <p className="text-white/70 text-sm mt-1">
                    Welcome{enrollment.client_name ? `, ${enrollment.client_name}` : ""}! Complete your assignments below.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons Row — inside header */}
            <div className="flex flex-wrap gap-3 mt-4">
              <Button
                size="sm"
                onClick={() => {
                  const currentIdx = Math.min(enrollment.current_session, unlockedSessions) - 1;
                  const session = sessions[currentIdx >= 0 ? currentIdx : 0];
                  if (session) navigate(`/coaching-room/${enrollment.id}/${session.session_number}`);
                }}
                className="gap-2 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm shadow-md"
              >
                <Video className="h-4 w-4" /> 🎯 Enter Coaching Room
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/coaching-review/${enrollment.id}`)}
                className="gap-2 bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-sm"
              >
                <ClipboardList className="h-4 w-4" /> 📋 Review Past Sessions
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-blue-600/10">
            <CardContent className="p-4 text-center">
              <Target className="h-5 w-5 mx-auto mb-1.5 text-blue-500" />
              <p className="text-xl font-bold text-blue-600">{sessions.length}</p>
              <p className="text-[11px] text-muted-foreground">Total Sessions</p>
            </CardContent>
          </Card>
          <Card className="border-green-500/20 bg-gradient-to-br from-green-500/5 to-green-600/10">
            <CardContent className="p-4 text-center">
              <CheckCircle2 className="h-5 w-5 mx-auto mb-1.5 text-green-500" />
              <p className="text-xl font-bold text-green-600">{completedHw}</p>
              <p className="text-[11px] text-muted-foreground">Tasks Done</p>
            </CardContent>
          </Card>
          <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-amber-600/10">
            <CardContent className="p-4 text-center">
              <Rocket className="h-5 w-5 mx-auto mb-1.5 text-amber-500" />
              <p className="text-xl font-bold text-amber-600">{unlockedSessions}</p>
              <p className="text-[11px] text-muted-foreground">Unlocked</p>
            </CardContent>
          </Card>
          <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-purple-600/10">
            <CardContent className="p-4 text-center">
              <Trophy className="h-5 w-5 mx-auto mb-1.5 text-purple-500" />
              <p className="text-xl font-bold text-purple-600">{progressPct}%</p>
              <p className="text-[11px] text-muted-foreground">Progress</p>
            </CardContent>
          </Card>
        </div>

        {/* Progress Bar */}
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <span className="font-semibold">Overall Progress</span>
              </div>
              <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/30">
                {completedHw}/{totalHw} tasks
              </Badge>
            </div>
            <Progress value={progressPct} className="h-3" />
            <p className="text-xs text-muted-foreground mt-2">
              {progressPct}% complete · {unlockedSessions} of {sessions.length} sessions unlocked
            </p>
          </CardContent>
        </Card>

        {/* Sessions */}
        <Accordion type="single" collapsible defaultValue={`session-${Math.min(enrollment.current_session, unlockedSessions)}`}>
          {sessions.map((session) => {
            const isLocked = session.session_number > unlockedSessions;
            const sessionHw = getSessionHomework(session.id);
            const sessionProg = getSessionProgress(session.id);
            const allDone = completedSessions[session.session_number] || (sessionProg === 100 && sessionHw.length > 0);
            const SessionIcon = getSessionIcon(session.session_number);
            const colorGrad = sessionColors[(session.session_number - 1) % sessionColors.length];

            return (
              <AccordionItem key={session.id} value={`session-${session.session_number}`} disabled={isLocked} className="border rounded-lg mb-3 overflow-hidden">
                <AccordionTrigger className="hover:no-underline px-4" disabled={isLocked}>
                  <div className={`flex items-center gap-3 text-left ${isLocked ? "opacity-50" : ""}`}>
                    {isLocked ? (
                      <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                      </div>
                    ) : (
                      <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${colorGrad} flex items-center justify-center shrink-0 shadow-sm`}>
                        {allDone ? (
                          <CheckCircle2 className="h-4 w-4 text-white" />
                        ) : (
                          <SessionIcon className="h-4 w-4 text-white" />
                        )}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">Session {session.session_number}</span>
                        {isLocked ? (
                          <Badge variant="outline" className="text-[10px]">
                            🔒 Unlocks Week {session.session_number}
                          </Badge>
                        ) : allDone ? (
                          <Badge className="bg-green-500 text-white text-[10px] border-0">✓ Complete</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px]">{sessionProg}%</Badge>
                        )}
                      </div>
                      <p className="text-sm text-foreground truncate">{session.title}</p>
                    </div>
                  </div>
                </AccordionTrigger>
                {!isLocked && (
                  <AccordionContent>
                    <div className="space-y-4 px-4 pb-2">
                      {/* Session Action Buttons */}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() => navigate(`/coaching-room/${enrollment.id}/${session.session_number}`)}
                          className={`gap-2 bg-gradient-to-r ${colorGrad} text-white border-0 shadow-sm hover:opacity-90`}
                        >
                          <Video className="h-4 w-4" /> Enter Coaching Room
                        </Button>
                        {session.pdf_filename && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-2"
                            onClick={async () => {
                              const { data, error } = await supabase.storage
                                .from("coaching-handouts")
                                .createSignedUrl(`handouts/${session.pdf_filename}`, 300);
                              if (error || !data?.signedUrl) {
                                toast.error("Handout not available yet. Check back soon!");
                                return;
                              }
                              window.open(data.signedUrl, "_blank");
                            }}
                          >
                            <Download className="h-4 w-4" />
                            Download Handout
                          </Button>
                        )}
                      </div>

                      {session.description && (
                        <p className="text-sm text-foreground leading-relaxed">{session.description}</p>
                      )}

                      {session.topics && session.topics.length > 0 && (
                        <div className="bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-lg p-4 border border-indigo-500/10">
                          <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                            <BookOpen className="h-4 w-4" /> Topics Covered
                          </h4>
                          <ul className="text-sm text-foreground space-y-1.5">
                            {session.topics.map((t, i) => {
                              const route = getCoachingTopicRoute(t);
                              return (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-indigo-500 mt-0.5">•</span>
                                  {route ? (
                                    <Link
                                      to={`${route}?from=coach`}
                                      className="text-indigo-700 dark:text-indigo-300 hover:underline inline-flex items-center gap-1"
                                    >
                                      {t}
                                      <ArrowUpRight className="h-3 w-3 opacity-70" />
                                    </Link>
                                  ) : (
                                    <span>{t}</span>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}

                      {sessionHw.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                            <Sparkles className="h-4 w-4" /> Homework Assignments
                          </h4>
                          {sessionHw.map((hw) => (
                            <Card key={hw.id} className="border-l-4 border-l-emerald-500/50 hover:shadow-sm transition-shadow">
                              <CardContent className="pt-4 pb-4 space-y-3">
                                <div className="flex items-start gap-3">
                                  <Checkbox
                                    checked={isHwCompleted(hw.id)}
                                    onCheckedChange={(checked) => toggleHomework(hw.id, !!checked)}
                                    disabled={savingId === hw.id}
                                    className="mt-0.5"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium ${isHwCompleted(hw.id) ? "line-through text-muted-foreground" : ""}`}>
                                      {hw.title}
                                    </p>
                                    {hw.description && (
                                      <p className="text-xs text-muted-foreground mt-1">{hw.description}</p>
                                    )}
                                  </div>
                                  {savingId === hw.id && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                                </div>
                                <div className="pl-7">
                                  <Textarea
                                    placeholder="Add notes, reflections, or questions..."
                                    value={notes[hw.id] || ""}
                                    onChange={(e) => setNotes(prev => ({ ...prev, [hw.id]: e.target.value }))}
                                    className="text-xs min-h-[60px] border-emerald-500/20 focus:border-emerald-500/40"
                                    rows={2}
                                  />
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => saveNotes(hw.id)}
                                    disabled={savingId === hw.id}
                                    className="mt-1 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/5"
                                  >
                                    💾 Save Notes
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                )}
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
    </>
  );
}
