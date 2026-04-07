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
import { BookOpen, CheckCircle2, Circle, ClipboardList, FileText, GraduationCap, Loader2, Lock, Trophy, Video, Rocket, Target, Sparkles, Download, MessageSquare, Calendar, Star } from "lucide-react";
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
      const [sessRes, hwRes, progRes] = await Promise.all([
        supabase.from("coaching_sessions").select("*").eq("program_id", enrollData.program_id).order("session_number"),
        supabase.from("coaching_homework").select("*").order("sort_order"),
        supabase.from("coaching_homework_progress").select("*").eq("enrollment_id", enrollData.id),
      ]);

      setSessions((sessRes.data || []) as Session[]);
      setHomework((hwRes.data || []) as Homework[]);
      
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

  return (
    <>
      <Helmet>
        <title>Coaching Portal | FocusOS</title>
      </Helmet>
      <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <GraduationCap className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Agency Launch Accelerator</h1>
              <p className="text-muted-foreground text-sm">
                Welcome{enrollment.client_name ? `, ${enrollment.client_name}` : ""}! Complete your assignments below.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/coaching-review/${enrollment.id}`)}
            className="gap-2 shrink-0"
          >
            <ClipboardList className="h-4 w-4" />
            Review Past Sessions
          </Button>
        </div>

        {/* Progress Overview */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <span className="font-semibold">Overall Progress</span>
              </div>
              <span className="text-sm font-medium">{completedHw}/{totalHw} tasks</span>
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
            const allDone = sessionProg === 100 && sessionHw.length > 0;

            return (
              <AccordionItem key={session.id} value={`session-${session.session_number}`} disabled={isLocked}>
                <AccordionTrigger className="hover:no-underline" disabled={isLocked}>
                  <div className={`flex items-center gap-3 text-left ${isLocked ? "opacity-50" : ""}`}>
                    {isLocked ? (
                      <Lock className="h-5 w-5 text-muted-foreground shrink-0" />
                    ) : allDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground shrink-0" />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">Session {session.session_number}</span>
                        {isLocked ? (
                          <Badge variant="outline" className="text-xs">
                            Unlocks Week {session.session_number}
                          </Badge>
                        ) : (
                          <Badge variant={allDone ? "default" : "secondary"} className={allDone ? "bg-emerald-500 text-xs" : "text-xs"}>
                            {allDone ? "Complete" : `${sessionProg}%`}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{session.title}</p>
                    </div>
                  </div>
                </AccordionTrigger>
                {!isLocked && (
                  <AccordionContent>
                    <div className="space-y-4 pl-8">
                      {/* Enter Coaching Room button */}
                      <Button
                        size="sm"
                        onClick={() => navigate(`/coaching-room/${enrollment.id}/${session.session_number}`)}
                        className="gap-2"
                      >
                        <Video className="h-4 w-4" /> Enter Coaching Room
                      </Button>

                      {session.description && (
                        <p className="text-sm text-muted-foreground">{session.description}</p>
                      )}

                      {session.topics && session.topics.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                            <BookOpen className="h-4 w-4" /> Topics Covered
                          </h4>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            {session.topics.map((t, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span> {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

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
                          <FileText className="h-4 w-4" />
                          Download Handout
                        </Button>
                      )}

                      {sessionHw.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                            📋 Homework Assignments
                          </h4>
                          {sessionHw.map((hw) => (
                            <Card key={hw.id} className="border-l-4 border-l-emerald-500/50">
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
                                  {savingId === hw.id && <Loader2 className="h-4 w-4 animate-spin" />}
                                </div>
                                <div className="pl-7">
                                  <Textarea
                                    placeholder="Add notes, reflections, or questions..."
                                    value={notes[hw.id] || ""}
                                    onChange={(e) => setNotes(prev => ({ ...prev, [hw.id]: e.target.value }))}
                                    className="text-xs min-h-[60px]"
                                    rows={2}
                                  />
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => saveNotes(hw.id)}
                                    disabled={savingId === hw.id}
                                    className="mt-1 text-xs"
                                  >
                                    Save Notes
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
