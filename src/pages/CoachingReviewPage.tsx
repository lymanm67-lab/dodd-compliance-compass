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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft, CheckCircle2, Circle, Clock, FileText, MessageSquare,
  Play, Video, BarChart3, BookOpen, Calendar, Loader2, ExternalLink, Send, HelpCircle
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Helmet } from "react-helmet-async";
import { useCoachingSessionReminders } from "@/hooks/useCoachingSessionReminders";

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
  useCoachingSessionReminders();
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
  const [openInNewTab, setOpenInNewTab] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("coaching_room_open_new_tab") === "true";
  });

  const updateOpenInNewTab = (val: boolean) => {
    setOpenInNewTab(val);
    localStorage.setItem("coaching_room_open_new_tab", String(val));
  };

  const openCoachingRoom = (sessionNumber: number) => {
    const url = `/coaching-room/${enrollmentId}/${sessionNumber}`;
    if (openInNewTab) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      navigate(url);
    }
  };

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

  // Auto-fetch recordings when a session with a Zoom URL is selected
  useEffect(() => {
    if (selectedSession === null) return;
    const session = sessions[selectedSession];
    if (session?.note?.zoom_meeting_url && !session.recordings && !loadingRecordings[selectedSession]) {
      fetchRecordings(selectedSession);
    }
  }, [selectedSession, sessions]);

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
        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 text-white shadow-lg">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA4KSIvPjwvc3ZnPg==')] opacity-60" />
          <div className="relative flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-white/80 hover:text-white hover:bg-white/10">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold tracking-tight">📋 Post-Coaching Review Room</h1>
              <p className="text-white/70 text-sm mt-1">
                {enrollment?.client_name || "Client"} — {(enrollment as any)?.coaching_programs?.title || "Program"}
              </p>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center gap-2">
                <Switch
                  id="open-new-tab"
                  checked={openInNewTab}
                  onCheckedChange={updateOpenInNewTab}
                />
                <Label htmlFor="open-new-tab" className="text-xs text-white/90 cursor-pointer whitespace-nowrap">
                  Open room in new tab
                </Label>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 text-center">
                <p className="text-2xl font-bold">{completedCount}/{totalCount}</p>
                <p className="text-xs text-white/60">Sessions</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 text-center">
                <p className="text-2xl font-bold">{Math.round(progressPct)}%</p>
                <p className="text-xs text-white/60">Progress</p>
              </div>
            </div>
          </div>
          <div className="relative mt-4">
            <Progress value={progressPct} className="h-2 bg-white/20" />
          </div>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 rounded-xl">
            <TabsTrigger value="dashboard" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white data-[state=active]:shadow-md transition-all">
              <BarChart3 className="h-4 w-4" /> Progress
            </TabsTrigger>
            <TabsTrigger value="timeline" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-md transition-all">
              <Clock className="h-4 w-4" /> Timeline
            </TabsTrigger>
            <TabsTrigger value="detail" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white data-[state=active]:shadow-md transition-all">
              <BookOpen className="h-4 w-4" /> Detail
            </TabsTrigger>
          </TabsList>

          {/* ── PROGRESS DASHBOARD ── */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Stat Cards Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-blue-600/10">
                <CardContent className="p-4 text-center">
                  <BarChart3 className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                  <p className="text-2xl font-bold text-blue-600">{totalCount}</p>
                  <p className="text-xs text-muted-foreground">Total Sessions</p>
                </CardContent>
              </Card>
              <Card className="border-green-500/20 bg-gradient-to-br from-green-500/5 to-green-600/10">
                <CardContent className="p-4 text-center">
                  <CheckCircle2 className="h-6 w-6 mx-auto mb-2 text-green-500" />
                  <p className="text-2xl font-bold text-green-600">{completedCount}</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-amber-600/10">
                <CardContent className="p-4 text-center">
                  <FileText className="h-6 w-6 mx-auto mb-2 text-amber-500" />
                  <p className="text-2xl font-bold text-amber-600">
                    {sessions.reduce((acc, s) => acc + (s.homework?.length || 0), 0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Homework Items</p>
                </CardContent>
              </Card>
              <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-purple-600/10">
                <CardContent className="p-4 text-center">
                  <Video className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                  <p className="text-2xl font-bold text-purple-600">
                    {sessions.filter(s => s.note?.zoom_meeting_url).length}
                  </p>
                  <p className="text-xs text-muted-foreground">Recordings</p>
                </CardContent>
              </Card>
            </div>

            {/* Session Cards Grid */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" /> Sessions Overview
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {sessions.map((s, i) => {
                  const hwTotal = s.homework?.length || 0;
                  const hwDone = s.homework?.filter((h) => h.progress?.completed).length || 0;
                  const colors = [
                    "from-blue-500/10 to-blue-600/5 border-blue-500/20 hover:border-blue-500/40",
                    "from-indigo-500/10 to-indigo-600/5 border-indigo-500/20 hover:border-indigo-500/40",
                    "from-purple-500/10 to-purple-600/5 border-purple-500/20 hover:border-purple-500/40",
                    "from-pink-500/10 to-pink-600/5 border-pink-500/20 hover:border-pink-500/40",
                    "from-teal-500/10 to-teal-600/5 border-teal-500/20 hover:border-teal-500/40",
                    "from-amber-500/10 to-amber-600/5 border-amber-500/20 hover:border-amber-500/40",
                  ];
                  const colorClass = colors[i % colors.length];
                  return (
                    <Card
                      key={s.id}
                      className={`cursor-pointer transition-all hover:shadow-lg hover:-translate-y-0.5 bg-gradient-to-br ${colorClass}`}
                      onClick={() => setSelectedSession(i)}
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <Badge variant={s.note?.session_completed ? "default" : "secondary"} className={s.note?.session_completed ? "bg-green-500 hover:bg-green-600" : ""}>
                            Session {s.session_number}
                          </Badge>
                          {s.note?.session_completed ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                          ) : (
                            <Circle className="h-5 w-5 text-muted-foreground/40" />
                          )}
                        </div>
                        <p className="font-semibold text-sm line-clamp-2">{s.title}</p>
                        {s.note?.completed_at && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(s.note.completed_at), "MMM d, yyyy")}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1.5">
                          {hwTotal > 0 && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                              📝 {hwDone}/{hwTotal}
                            </Badge>
                          )}
                          {s.note?.zoom_meeting_url && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-purple-600 border-purple-300">
                              🎥 Recording
                            </Badge>
                          )}
                          {s.note?.notes && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-blue-600 border-blue-300">
                              💬 Notes
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          {/* ── SESSION TIMELINE ── */}
          <TabsContent value="timeline" className="space-y-0">
            <div className="relative pl-8 border-l-2 border-gradient space-y-6" style={{ borderImage: "linear-gradient(to bottom, #3b82f6, #8b5cf6, #ec4899) 1" }}>
              {sessions.map((s, i) => (
                <div key={s.id} className="relative group">
                  <div
                    className={`absolute -left-[calc(2rem+5px)] w-5 h-5 rounded-full border-2 shadow-md transition-transform group-hover:scale-125 ${
                      s.note?.session_completed
                        ? "bg-green-500 border-green-400 shadow-green-500/30"
                        : "bg-background border-muted-foreground/40"
                    }`}
                  />
                  <Card
                    className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-0.5 border-l-4 border-l-transparent hover:border-l-primary"
                    onClick={() => setSelectedSession(i)}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0">
                            Session {s.session_number}
                          </Badge>
                          <span className="font-semibold">{s.title}</span>
                        </div>
                        {s.note?.completed_at && (
                          <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                            {format(new Date(s.note.completed_at), "MMM d, yyyy")}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {s.note?.session_completed && (
                          <Badge className="bg-green-500/10 text-green-600 border-green-500/30">
                            <CheckCircle2 className="h-3 w-3 mr-1" /> Completed
                          </Badge>
                        )}
                        {s.note?.notes && (
                          <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/30">
                            <MessageSquare className="h-3 w-3 mr-1" /> Client Notes
                          </Badge>
                        )}
                        {s.note?.coach_feedback && (
                          <Badge className="bg-purple-500/10 text-purple-600 border-purple-500/30">
                            <FileText className="h-3 w-3 mr-1" /> Coach Response
                          </Badge>
                        )}
                        {s.note?.zoom_meeting_url && (
                          <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/30">
                            <Video className="h-3 w-3 mr-1" /> Recording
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
          <TabsContent value="detail" className="space-y-5">
            {!detail ? (
              <Card className="border-dashed border-2">
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 flex items-center justify-center">
                    <BookOpen className="h-8 w-8 text-primary/40" />
                  </div>
                  <p className="text-muted-foreground font-medium">Select a session from the Dashboard or Timeline to view details.</p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Session Header */}
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <Badge className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-0 shadow-sm">
                          Session {detail.session_number}
                        </Badge>
                        <Badge variant={detail.note?.session_completed ? "default" : "secondary"} className={detail.note?.session_completed ? "bg-green-500 hover:bg-green-600" : ""}>
                          {detail.note?.session_completed ? "✓ Completed" : "In Progress"}
                        </Badge>
                      </div>
                      <h2 className="text-xl font-bold mt-2">{detail.title}</h2>
                      {detail.note?.completed_at && (
                        <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {format(new Date(detail.note.completed_at), "MMMM d, yyyy 'at' h:mm a")}
                        </p>
                      )}
                    </div>
                    <Button
                      onClick={() => openCoachingRoom(detail.session_number)}
                      className="gap-2 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white border-0 shadow-md"
                    >
                      <Video className="h-4 w-4" />
                      Open Coaching Room
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Description */}
                {detail.description && (
                  <Card className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">{detail.description}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Topics Covered */}
                {detail.topics && detail.topics.length > 0 && (
                  <Card className="border-l-4 border-l-indigo-500">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-indigo-500" /> Topics Covered
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {detail.topics.map((t, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm bg-indigo-500/5 rounded-lg p-2.5">
                            <CheckCircle2 className="h-4 w-4 mt-0.5 text-indigo-500 shrink-0" />
                            <span>{t}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Notes & Feedback Side by Side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border-l-4 border-l-blue-500">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-blue-500" /> My Notes & Questions
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Textarea
                        placeholder="Add your notes, questions, or reflections about this session..."
                        className="min-h-[120px] text-sm border-blue-500/20 focus:border-blue-500/40"
                        value={reviewNotes[detail.id] || ""}
                        onChange={(e) => setReviewNotes(prev => ({ ...prev, [detail.id]: e.target.value }))}
                      />
                      <Button
                        size="sm"
                        onClick={() => saveReviewNote(detail.id, detail.note?.id)}
                        disabled={savingNote}
                        className="gap-2 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 shadow-sm"
                      >
                        {savingNote ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        Save & Notify Coach
                      </Button>
                    </CardContent>
                  </Card>
                  <Card className="border-l-4 border-l-purple-500">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <FileText className="h-4 w-4 text-purple-500" /> Coach Feedback & Response
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {isCoach ? (
                        <>
                          <Textarea
                            placeholder="Respond to client notes, answer questions, or add feedback..."
                            className="min-h-[120px] text-sm border-purple-500/20 focus:border-purple-500/40"
                            value={coachFeedback[detail.id] || ""}
                            onChange={(e) => setCoachFeedback(prev => ({ ...prev, [detail.id]: e.target.value }))}
                          />
                          <Button
                            size="sm"
                            onClick={() => saveCoachFeedback(detail.id, detail.note?.id)}
                            disabled={savingFeedback}
                            className="gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-sm"
                          >
                            {savingFeedback ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            Send Response
                          </Button>
                        </>
                      ) : (
                        <div className={`rounded-lg p-4 text-sm ${detail.note?.coach_feedback ? "bg-purple-500/5 border border-purple-500/20" : "bg-muted/30"}`}>
                          <p className="text-muted-foreground whitespace-pre-wrap">
                            {detail.note?.coach_feedback || "No feedback recorded yet. Your coach will respond here."}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Homework */}
                {detail.homework && detail.homework.length > 0 && (
                  <Card className="border-l-4 border-l-amber-500">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <FileText className="h-4 w-4 text-amber-500" /> Homework Assignments
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Accordion type="multiple">
                        {detail.homework.map((hw) => (
                          <AccordionItem key={hw.id} value={hw.id}>
                            <AccordionTrigger className="text-sm hover:no-underline">
                              <div className="flex items-center gap-2">
                                {hw.progress?.completed ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                                ) : (
                                  <Circle className="h-4 w-4 text-amber-400" />
                                )}
                                <span className="font-medium">{hw.title}</span>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent className="text-sm space-y-2">
                              {hw.description && (
                                <p className="text-muted-foreground">{hw.description}</p>
                              )}
                              {hw.progress?.completed && hw.progress.completed_at && (
                                <p className="text-xs text-green-600 bg-green-500/10 inline-block px-2 py-1 rounded-full">
                                  ✓ Completed {format(new Date(hw.progress.completed_at), "MMM d, yyyy")}
                                </p>
                              )}
                              {hw.progress?.notes && (
                                <div className="bg-muted/50 p-3 rounded-lg border">
                                  <p className="text-xs font-medium mb-1 text-muted-foreground">Client Notes:</p>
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
                <Card className="border-l-4 border-l-teal-500">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Video className="h-4 w-4 text-teal-500" /> Session Recording
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!detail.note?.zoom_meeting_url ? (
                      <div className="text-center py-4">
                        <Video className="h-8 w-8 mx-auto mb-2 text-muted-foreground/30" />
                        <p className="text-sm text-muted-foreground">No Zoom meeting linked to this session.</p>
                      </div>
                    ) : !detail.recordings ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fetchRecordings(selectedSession!)}
                        disabled={loadingRecordings[selectedSession!]}
                        className="gap-2 border-teal-500/30 text-teal-600 hover:bg-teal-500/5"
                      >
                        {loadingRecordings[selectedSession!] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                        Load Recordings
                      </Button>
                    ) : detail.recordings.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No cloud recordings found. Ensure Zoom cloud recording is enabled.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {detail.recordings.map((rec) => (
                          <div
                            key={rec.id}
                            className="flex items-center justify-between p-3 bg-teal-500/5 rounded-lg border border-teal-500/20"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center">
                                <Play className="h-4 w-4 text-teal-500" />
                              </div>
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
                              className="gap-1 border-teal-500/30 text-teal-600 hover:bg-teal-500/10"
                            >
                              <ExternalLink className="h-4 w-4" /> Watch
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Session Navigation */}
                <div className="flex justify-between pt-2">
                  <Button
                    variant="outline"
                    disabled={selectedSession === 0}
                    onClick={() => setSelectedSession((prev) => (prev !== null ? prev - 1 : 0))}
                    className="gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" /> Previous
                  </Button>
                  <Button
                    variant="outline"
                    disabled={selectedSession === sessions.length - 1}
                    onClick={() =>
                      setSelectedSession((prev) =>
                        prev !== null ? prev + 1 : 0
                      )
                    }
                    className="gap-2"
                  >
                    Next <ArrowLeft className="h-4 w-4 rotate-180" />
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
