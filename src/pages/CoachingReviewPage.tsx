import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft, CheckCircle2, Circle, Clock, FileText, MessageSquare,
  Play, Video, BarChart3, BookOpen, Calendar, Loader2, ExternalLink, Send, HelpCircle
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Helmet } from "react-helmet-async";

interface SessionWithNotes {
  id: string;
  session_number: number;
  title: string;
  description: string | null;
  topics: string[] | null;
  note?: {
    id: string;
    notes: string | null;
    coach_feedback: string | null;
    session_completed: boolean;
    completed_at: string | null;
    zoom_meeting_url: string | null;
  };
  homework?: Array<{
    id: string;
    title: string;
    description: string | null;
    progress?: {
      completed: boolean;
      completed_at: string | null;
      notes: string | null;
    };
  }>;
  recordings?: Array<{
    id: string;
    file_type: string;
    play_url: string;
    recording_type: string;
    recording_start: string;
    recording_end: string;
  }>;
}

const CoachingReviewPage = () => {
  const { enrollmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<SessionWithNotes[]>([]);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<number | null>(null);
  const [loadingRecordings, setLoadingRecordings] = useState<Record<number, boolean>>({});
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [coachFeedback, setCoachFeedback] = useState<Record<string, string>>({});
  const [savingNote, setSavingNote] = useState(false);
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [isCoach, setIsCoach] = useState(false);

  useEffect(() => {
    if (user && enrollmentId) loadData();
  }, [user, enrollmentId]);

  const loadData = async () => {
    try {
      // Get enrollment
      const { data: enrollData } = await supabase
        .from("coaching_enrollments")
        .select("*, coaching_programs(*)")
        .eq("id", enrollmentId)
        .single();

      if (!enrollData) {
        toast.error("Enrollment not found");
        navigate("/coaching-manager");
        return;
      }
      setEnrollment(enrollData);
      setIsCoach(enrollData.coach_id === user!.id);

      // Pre-populate review notes from existing session notes
      const notesMap: Record<string, string> = {};

      // Get all sessions for this program
      const { data: sessionsData } = await supabase
        .from("coaching_sessions")
        .select("*")
        .eq("program_id", enrollData.program_id)
        .order("session_number");

      // Get all session notes for this enrollment
      const { data: notesData } = await supabase
        .from("coaching_session_notes")
        .select("*")
        .eq("enrollment_id", enrollmentId!);

      // Get all homework
      const { data: homeworkData } = await supabase
        .from("coaching_homework")
        .select("*, coaching_homework_progress(*)");

      // Merge data
      const merged: SessionWithNotes[] = (sessionsData || []).map((s) => {
        const note = (notesData || []).find((n) => n.session_id === s.id);
        const sessionHomework = (homeworkData || [])
          .filter((h) => h.session_id === s.id)
          .map((h) => ({
            id: h.id,
            title: h.title,
            description: h.description,
            progress: (h.coaching_homework_progress || []).find(
              (p: any) => p.enrollment_id === enrollmentId
            ),
          }));

        return {
          ...s,
          note: note
            ? {
                id: note.id,
                notes: note.notes,
                coach_feedback: note.coach_feedback,
                session_completed: note.session_completed || false,
                completed_at: note.completed_at,
                zoom_meeting_url: note.zoom_meeting_url,
              }
            : undefined,
          homework: sessionHomework,
        };
      });

      setSessions(merged);

      // Populate review notes and coach feedback from existing notes
      const feedbackMap: Record<string, string> = {};
      (notesData || []).forEach((n) => {
        if (n.notes) notesMap[n.session_id] = n.notes;
        if (n.coach_feedback) feedbackMap[n.session_id] = n.coach_feedback;
      });
      setReviewNotes(notesMap);
      setCoachFeedback(feedbackMap);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load review data");
    } finally {
      setLoading(false);
    }
  };

  const saveReviewNote = async (sessionId: string, noteId?: string) => {
    setSavingNote(true);
    try {
      const noteText = reviewNotes[sessionId] || "";
      if (noteId) {
        await supabase
          .from("coaching_session_notes")
          .update({ notes: noteText })
          .eq("id", noteId);
      } else {
        const session = sessions.find(s => s.id === sessionId);
        if (!session) return;
        const { data } = await supabase
          .from("coaching_session_notes")
          .insert({
            enrollment_id: enrollmentId!,
            session_id: sessionId,
            notes: noteText,
          })
          .select()
          .single();
        if (data) {
          setSessions(prev => prev.map(s =>
            s.id === sessionId
              ? { ...s, note: { id: data.id, notes: data.notes, coach_feedback: data.coach_feedback, session_completed: data.session_completed || false, completed_at: data.completed_at, zoom_meeting_url: data.zoom_meeting_url } }
              : s
          ));
        }
      }

      // Send email notification to coach (only if client is saving)
      if (!isCoach && noteText.trim()) {
        const session = sessions.find(s => s.id === sessionId);
        try {
          await supabase.functions.invoke("notify-client-notes", {
            body: {
              client_name: enrollment?.client_name || "Client",
              session_title: session?.title || "Session",
              session_number: session?.session_number || 0,
              notes_text: noteText,
              type: "client_notes",
            },
          });
        } catch (emailErr) {
          console.error("Email notification failed:", emailErr);
        }
      }

      toast.success("Notes saved & coach notified!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save notes");
    } finally {
      setSavingNote(false);
    }
  };

  const saveCoachFeedback = async (sessionId: string, noteId?: string) => {
    setSavingFeedback(true);
    try {
      const feedbackText = coachFeedback[sessionId] || "";
      if (noteId) {
        await supabase
          .from("coaching_session_notes")
          .update({ coach_feedback: feedbackText })
          .eq("id", noteId);
      } else {
        const { data } = await supabase
          .from("coaching_session_notes")
          .insert({
            enrollment_id: enrollmentId!,
            session_id: sessionId,
            coach_feedback: feedbackText,
          })
          .select()
          .single();
        if (data) {
          setSessions(prev => prev.map(s =>
            s.id === sessionId
              ? { ...s, note: { id: data.id, notes: data.notes, coach_feedback: data.coach_feedback, session_completed: data.session_completed || false, completed_at: data.completed_at, zoom_meeting_url: data.zoom_meeting_url } }
              : s
          ));
        }
      }

      // Send email notification about coach response
      if (feedbackText.trim()) {
        const session = sessions.find(s => s.id === sessionId);
        try {
          await supabase.functions.invoke("notify-client-notes", {
            body: {
              client_name: enrollment?.client_name || "Client",
              session_title: session?.title || "Session",
              session_number: session?.session_number || 0,
              notes_text: feedbackText,
              type: "coach_response",
            },
          });
        } catch (emailErr) {
          console.error("Email notification failed:", emailErr);
        }
      }

      toast.success("Response saved & notification sent!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save response");
    } finally {
      setSavingFeedback(false);
    }
  };

  const fetchRecordings = async (sessionIndex: number) => {
    const session = sessions[sessionIndex];
    if (!session?.note?.zoom_meeting_url) return;

    // Extract meeting ID from Zoom URL
    const match = session.note.zoom_meeting_url.match(/\/j\/(\d+)/);
    if (!match) {
      toast.error("Could not extract meeting ID from Zoom URL");
      return;
    }

    setLoadingRecordings((prev) => ({ ...prev, [sessionIndex]: true }));
    try {
      const { data, error } = await supabase.functions.invoke("get-zoom-recordings", {
        body: { meeting_id: match[1] },
      });

      if (error) throw error;

      setSessions((prev) =>
        prev.map((s, i) =>
          i === sessionIndex ? { ...s, recordings: data.recordings || [] } : s
        )
      );

      if (!data.recordings?.length) {
        toast.info("No recordings found for this session");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch recordings");
    } finally {
      setLoadingRecordings((prev) => ({ ...prev, [sessionIndex]: false }));
    }
  };

  const completedCount = sessions.filter((s) => s.note?.session_completed).length;
  const totalCount = sessions.length;
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const detail = selectedSession !== null ? sessions[selectedSession] : null;

  return (
    <>
      <Helmet>
        <title>Coaching Review Room | FocusOS</title>
      </Helmet>
      <div className="container mx-auto px-4 py-6 max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Post-Coaching Review Room</h1>
            <p className="text-muted-foreground text-sm">
              {enrollment?.client_name || "Client"} — {(enrollment as any)?.coaching_programs?.title || "Program"}
            </p>
          </div>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" /> Progress Dashboard
            </TabsTrigger>
            <TabsTrigger value="timeline" className="flex items-center gap-2">
              <Clock className="h-4 w-4" /> Session Timeline
            </TabsTrigger>
            <TabsTrigger value="detail" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" /> Session Detail
            </TabsTrigger>
          </TabsList>

          {/* ── PROGRESS DASHBOARD ── */}
          <TabsContent value="dashboard" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Overall Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span>{completedCount} of {totalCount} sessions completed</span>
                  <span className="font-semibold">{Math.round(progressPct)}%</span>
                </div>
                <Progress value={progressPct} className="h-3" />
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {sessions.map((s, i) => {
                const hwTotal = s.homework?.length || 0;
                const hwDone = s.homework?.filter((h) => h.progress?.completed).length || 0;
                return (
                  <Card
                    key={s.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      s.note?.session_completed
                        ? "border-green-500/40 bg-green-500/5"
                        : "border-border"
                    }`}
                    onClick={() => setSelectedSession(i)}
                  >
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant={s.note?.session_completed ? "default" : "secondary"}>
                          Session {s.session_number}
                        </Badge>
                        {s.note?.session_completed ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                          <Circle className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <p className="font-medium text-sm line-clamp-1">{s.title}</p>
                      {s.note?.completed_at && (
                        <p className="text-xs text-muted-foreground">
                          <Calendar className="inline h-3 w-3 mr-1" />
                          {format(new Date(s.note.completed_at), "MMM d, yyyy")}
                        </p>
                      )}
                      {hwTotal > 0 && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <FileText className="h-3 w-3" />
                          Homework: {hwDone}/{hwTotal}
                        </div>
                      )}
                      {s.note?.zoom_meeting_url && (
                        <div className="flex items-center gap-1 text-xs text-primary">
                          <Video className="h-3 w-3" /> Recording available
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* ── SESSION TIMELINE ── */}
          <TabsContent value="timeline" className="space-y-0">
            <div className="relative pl-6 border-l-2 border-primary/20 space-y-6">
              {sessions.map((s, i) => (
                <div key={s.id} className="relative">
                  <div
                    className={`absolute -left-[calc(1.5rem+1px)] w-4 h-4 rounded-full border-2 ${
                      s.note?.session_completed
                        ? "bg-green-500 border-green-500"
                        : "bg-background border-muted-foreground"
                    }`}
                  />
                  <Card
                    className="cursor-pointer hover:shadow-md transition-all"
                    onClick={() => setSelectedSession(i)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">Session {s.session_number}</Badge>
                          <span className="font-semibold text-sm">{s.title}</span>
                        </div>
                        {s.note?.completed_at && (
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(s.note.completed_at), "MMM d, yyyy")}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {s.note?.session_completed && (
                          <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                            <CheckCircle2 className="h-3 w-3 mr-1" /> Completed
                          </Badge>
                        )}
                        {s.note?.notes && (
                          <Badge variant="secondary">
                            <MessageSquare className="h-3 w-3 mr-1" /> Has Notes
                          </Badge>
                        )}
                        {s.note?.coach_feedback && (
                          <Badge variant="secondary">
                            <FileText className="h-3 w-3 mr-1" /> Coach Feedback
                          </Badge>
                        )}
                        {s.note?.zoom_meeting_url && (
                          <Badge variant="secondary">
                            <Video className="h-3 w-3 mr-1" /> Zoom
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* ── SESSION DETAIL ── */}
          <TabsContent value="detail" className="space-y-4">
            {!detail ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-40" />
                  <p>Select a session from the Dashboard or Timeline to view details.</p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">
                      Session {detail.session_number}: {detail.title}
                    </h2>
                    {detail.note?.completed_at && (
                      <p className="text-sm text-muted-foreground">
                        Completed {format(new Date(detail.note.completed_at), "MMMM d, yyyy 'at' h:mm a")}
                      </p>
                    )}
                  </div>
                  <Badge variant={detail.note?.session_completed ? "default" : "secondary"}>
                    {detail.note?.session_completed ? "Completed" : "Not Completed"}
                  </Badge>
                </div>

                {detail.description && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Session Description</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{detail.description}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Topics Covered */}
                {detail.topics && detail.topics.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <BookOpen className="h-4 w-4" /> Topics Covered
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {detail.topics.map((t, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500 shrink-0" />
                            {t}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Notes & Questions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" /> My Notes & Questions
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Textarea
                        placeholder="Add your notes, questions, or reflections about this session..."
                        className="min-h-[120px] text-sm"
                        value={reviewNotes[detail.id] || ""}
                        onChange={(e) => setReviewNotes(prev => ({ ...prev, [detail.id]: e.target.value }))}
                      />
                      <Button
                        size="sm"
                        onClick={() => saveReviewNote(detail.id, detail.note?.id)}
                        disabled={savingNote}
                        className="gap-2"
                      >
                        {savingNote ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        Save Notes
                      </Button>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <FileText className="h-4 w-4" /> Coach Feedback & Response
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {isCoach ? (
                        <>
                          <Textarea
                            placeholder="Respond to client notes, answer questions, or add feedback..."
                            className="min-h-[120px] text-sm"
                            value={coachFeedback[detail.id] || ""}
                            onChange={(e) => setCoachFeedback(prev => ({ ...prev, [detail.id]: e.target.value }))}
                          />
                          <Button
                            size="sm"
                            onClick={() => saveCoachFeedback(detail.id, detail.note?.id)}
                            disabled={savingFeedback}
                            className="gap-2"
                          >
                            {savingFeedback ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            Send Response
                          </Button>
                        </>
                      ) : (
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {detail.note?.coach_feedback || "No feedback recorded yet. Your coach will respond here."}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Homework */}
                {detail.homework && detail.homework.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <FileText className="h-4 w-4" /> Homework Assignments
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Accordion type="multiple">
                        {detail.homework.map((hw) => (
                          <AccordionItem key={hw.id} value={hw.id}>
                            <AccordionTrigger className="text-sm">
                              <div className="flex items-center gap-2">
                                {hw.progress?.completed ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                                ) : (
                                  <Circle className="h-4 w-4 text-muted-foreground" />
                                )}
                                {hw.title}
                              </div>
                            </AccordionTrigger>
                            <AccordionContent className="text-sm space-y-2">
                              {hw.description && (
                                <p className="text-muted-foreground">{hw.description}</p>
                              )}
                              {hw.progress?.completed && hw.progress.completed_at && (
                                <p className="text-xs text-green-600">
                                  Completed {format(new Date(hw.progress.completed_at), "MMM d, yyyy")}
                                </p>
                              )}
                              {hw.progress?.notes && (
                                <div className="bg-muted/50 p-3 rounded-lg">
                                  <p className="text-xs font-medium mb-1">Client Notes:</p>
                                  <p className="text-xs">{hw.progress.notes}</p>
                                </div>
                              )}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </CardContent>
                  </Card>
                )}

                {/* Zoom Recordings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Video className="h-4 w-4" /> Session Recording
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!detail.note?.zoom_meeting_url ? (
                      <p className="text-sm text-muted-foreground">No Zoom meeting was linked to this session.</p>
                    ) : !detail.recordings ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fetchRecordings(selectedSession!)}
                        disabled={loadingRecordings[selectedSession!]}
                      >
                        {loadingRecordings[selectedSession!] ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <Play className="h-4 w-4 mr-2" />
                        )}
                        Load Recordings
                      </Button>
                    ) : detail.recordings.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No cloud recordings found. Ensure Zoom cloud recording is enabled in your account settings.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {detail.recordings.map((rec) => (
                          <div
                            key={rec.id}
                            className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                          >
                            <div className="flex items-center gap-3">
                              <Play className="h-5 w-5 text-primary" />
                              <div>
                                <p className="text-sm font-medium capitalize">
                                  {rec.recording_type.replace(/_/g, " ")}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {rec.recording_start &&
                                    format(new Date(rec.recording_start), "MMM d, yyyy h:mm a")}
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(rec.play_url, "_blank")}
                            >
                              <ExternalLink className="h-4 w-4 mr-1" /> Watch
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Navigation between sessions */}
                <div className="flex justify-between">
                  <Button
                    variant="outline"
                    disabled={selectedSession === 0}
                    onClick={() => setSelectedSession((prev) => (prev !== null ? prev - 1 : 0))}
                  >
                    ← Previous Session
                  </Button>
                  <Button
                    variant="outline"
                    disabled={selectedSession === sessions.length - 1}
                    onClick={() =>
                      setSelectedSession((prev) =>
                        prev !== null ? prev + 1 : 0
                      )
                    }
                  >
                    Next Session →
                  </Button>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default CoachingReviewPage;
