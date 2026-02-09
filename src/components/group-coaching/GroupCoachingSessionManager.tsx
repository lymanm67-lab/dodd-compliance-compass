import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { createZoomMeeting } from "@/hooks/useMeetingScheduler";
import {
  Video, Plus, Loader2, Calendar, Clock, ExternalLink,
  Copy, Users, Pencil, Trash2, ChevronDown, ChevronUp,
  CheckCircle2, XCircle, AlertCircle, Save, X, UserCheck,
} from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface CoachingSession {
  id: string;
  cohort_name: string;
  week_number: number;
  session_title: string;
  session_date: string;
  start_time: string;
  end_time: string;
  zoom_join_url: string | null;
  zoom_start_url: string | null;
  zoom_meeting_id: number | null;
  zoom_password: string | null;
  status: string;
  notes: string | null;
}

interface Signup {
  id: string;
  name: string | null;
  email: string;
  provider_type: string | null;
  current_phase: string | null;
  created_at: string;
}

const STATUS_OPTIONS = [
  { value: "scheduled", label: "Scheduled", icon: Calendar, color: "text-blue-500" },
  { value: "completed", label: "Completed", icon: CheckCircle2, color: "text-emerald-500" },
  { value: "cancelled", label: "Cancelled", icon: XCircle, color: "text-destructive" },
  { value: "postponed", label: "Postponed", icon: AlertCircle, color: "text-amber-500" },
];

export function GroupCoachingSessionManager() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [cohortName, setCohortName] = useState("Cohort 1");
  const [weekNumber, setWeekNumber] = useState(1);
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [startTime, setStartTime] = useState("11:00");
  const [endTime, setEndTime] = useState("12:30");

  const { data: sessions, isLoading } = useQuery({
    queryKey: ["coachingSessions"],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from("group_coaching_sessions" as any)
        .select("*")
        .order("session_date", { ascending: true })
        .order("start_time", { ascending: true }) as any);
      if (error) throw error;
      return (data || []) as CoachingSession[];
    },
  });

  const { data: signups } = useQuery({
    queryKey: ["coachingSignups"],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from("group_coaching_signups" as any)
        .select("*")
        .order("created_at", { ascending: false }) as any);
      if (error) throw error;
      return (data || []) as Signup[];
    },
  });

  const createSession = useMutation({
    mutationFn: async () => {
      if (!sessionTitle || !sessionDate) {
        throw new Error("Please fill in session title and date");
      }
      const [sh, sm] = startTime.split(":").map(Number);
      const [eh, em] = endTime.split(":").map(Number);
      const duration = (eh * 60 + em) - (sh * 60 + sm);
      if (duration <= 0) throw new Error("End time must be after start time");

      const zoomTopic = `FocusOS Group Coaching - ${cohortName} - Week ${weekNumber}: ${sessionTitle}`;
      const startDateTime = `${sessionDate}T${startTime}:00`;

      const zoom = await createZoomMeeting({
        topic: zoomTopic,
        start_time: startDateTime,
        duration,
        agenda: `Group coaching session for ${cohortName}. Week ${weekNumber}: ${sessionTitle}`,
      });

      const { error } = await (supabase
        .from("group_coaching_sessions" as any)
        .insert({
          cohort_name: cohortName,
          week_number: weekNumber,
          session_title: sessionTitle,
          session_date: sessionDate,
          start_time: startTime,
          end_time: endTime,
          zoom_meeting_id: zoom?.meeting_id || null,
          zoom_join_url: zoom?.join_url || null,
          zoom_start_url: zoom?.start_url || null,
          zoom_password: zoom?.password || null,
          status: "scheduled",
        }) as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coachingSessions"] });
      toast({ title: "Session created!", description: "Zoom meeting generated automatically." });
      setSessionTitle("");
      setSessionDate("");
      setWeekNumber((prev) => prev + 1);
      setIsCreating(false);
    },
    onError: (e) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const copyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({ title: "Link copied!" });
  };

  const upcomingSessions = (sessions || []).filter(
    (s) => s.session_date >= format(new Date(), "yyyy-MM-dd")
  );
  const pastSessions = (sessions || []).filter(
    (s) => s.session_date < format(new Date(), "yyyy-MM-dd")
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Group Coaching Sessions
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Create, edit, and manage sessions with auto-generated Zoom links
          </p>
        </div>
        <Button onClick={() => setIsCreating(!isCreating)} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Session</span>
        </Button>
      </div>

      {/* Create form */}
      {isCreating && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Video className="h-4 w-4 text-blue-600" />
              Create Coaching Session
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Cohort Name</Label>
                <Input value={cohortName} onChange={(e) => setCohortName(e.target.value)} placeholder="Cohort 1" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Week #</Label>
                <Input type="number" min={1} max={12} value={weekNumber} onChange={(e) => setWeekNumber(parseInt(e.target.value))} className="mt-1" />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-xs">Session Title</Label>
                <Input value={sessionTitle} onChange={(e) => setSessionTitle(e.target.value)} placeholder="e.g. Getting Started with DODD Compliance" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Date</Label>
                <Input type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} className="mt-1" />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label className="text-xs">Start</Label>
                  <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="mt-1" />
                </div>
                <div className="flex-1">
                  <Label className="text-xs">End</Label>
                  <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="mt-1" />
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={() => createSession.mutate()} disabled={createSession.isPending} size="sm" className="gap-1.5">
                {createSession.isPending ? (
                  <><Loader2 className="h-3.5 w-3.5 animate-spin" />Creating...</>
                ) : (
                  <><Video className="h-3.5 w-3.5" />Create with Zoom</>
                )}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setIsCreating(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming sessions */}
      <div>
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Upcoming ({upcomingSessions.length})
        </h3>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : upcomingSessions.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <Calendar className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No upcoming sessions</p>
              <p className="text-xs text-muted-foreground mt-1">Create your first coaching session above</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {upcomingSessions.map((session) => (
              <SessionCard key={session.id} session={session} onCopyLink={copyLink} signups={signups || []} />
            ))}
          </div>
        )}
      </div>

      {/* Signups overview */}
      <SignupsOverview signups={signups || []} />

      {/* Past sessions */}
      {pastSessions.length > 0 && (
        <div>
          <Separator className="mb-4" />
          <h3 className="font-semibold text-sm mb-3 text-muted-foreground">
            Past Sessions ({pastSessions.length})
          </h3>
          <div className="space-y-2 opacity-70">
            {pastSessions.map((session) => (
              <SessionCard key={session.id} session={session} onCopyLink={copyLink} signups={signups || []} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SessionCard({
  session,
  onCopyLink,
  signups,
}: {
  session: CoachingSession;
  onCopyLink: (url: string) => void;
  signups: Signup[];
}) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(session.session_title);
  const [editDate, setEditDate] = useState(session.session_date);
  const [editStart, setEditStart] = useState(session.start_time.slice(0, 5));
  const [editEnd, setEditEnd] = useState(session.end_time.slice(0, 5));
  const [editStatus, setEditStatus] = useState(session.status);
  const [editNotes, setEditNotes] = useState(session.notes || "");

  const sessionSignups = signups.filter(
    (s) => s.current_phase === `session:${session.id}`
  );

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase
        .from("group_coaching_sessions" as any)
        .update({
          session_title: editTitle,
          session_date: editDate,
          start_time: editStart,
          end_time: editEnd,
          status: editStatus,
          notes: editNotes || null,
        })
        .eq("id", session.id) as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coachingSessions"] });
      toast({ title: "Session updated" });
      setIsEditing(false);
    },
    onError: (e) => {
      toast({ title: "Error updating", description: e.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase
        .from("group_coaching_sessions" as any)
        .delete()
        .eq("id", session.id) as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coachingSessions"] });
      toast({ title: "Session deleted" });
    },
    onError: (e) => {
      toast({ title: "Error deleting", description: e.message, variant: "destructive" });
    },
  });

  const statusInfo = STATUS_OPTIONS.find((s) => s.value === session.status) || STATUS_OPTIONS[0];

  if (isEditing) {
    return (
      <Card className="border-primary/30">
        <CardContent className="pt-4 space-y-3">
          <div>
            <Label className="text-xs">Session Title</Label>
            <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="mt-1" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <Label className="text-xs">Date</Label>
              <Input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Start</Label>
              <Input type="time" value={editStart} onChange={(e) => setEditStart(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">End</Label>
              <Input type="time" value={editEnd} onChange={(e) => setEditEnd(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">Status</Label>
              <Select value={editStatus} onValueChange={setEditStatus}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label className="text-xs">Notes</Label>
            <Input value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Optional notes..." className="mt-1" />
          </div>
          <div className="flex gap-2">
            <Button size="sm" className="gap-1.5" onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save
            </Button>
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setIsEditing(false)}>
              <X className="h-3.5 w-3.5" /> Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="border rounded-lg p-4 bg-card hover:bg-muted/30 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className="text-xs">{session.cohort_name}</Badge>
            <Badge variant="outline" className="text-xs">Week {session.week_number}</Badge>
            <Badge variant="outline" className={`text-xs gap-1 ${statusInfo.color}`}>
              <statusInfo.icon className="h-3 w-3" />
              {statusInfo.label}
            </Badge>
            {sessionSignups.length > 0 && (
              <Badge variant="secondary" className="text-xs gap-1">
                <UserCheck className="h-3 w-3" />
                {sessionSignups.length} enrolled
              </Badge>
            )}
          </div>
          <p className="font-medium mt-1.5 truncate">{session.session_title}</p>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {format(new Date(session.session_date + "T00:00:00"), "MMM d, yyyy")}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {session.start_time.slice(0, 5)} - {session.end_time.slice(0, 5)}
            </span>
          </div>
          {session.notes && (
            <p className="text-xs text-muted-foreground mt-1 italic">{session.notes}</p>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setIsEditing(true)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete session?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete "{session.session_title}". This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => deleteMutation.mutate()} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          {session.zoom_join_url ? (
            <>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => onCopyLink(session.zoom_join_url!)}>
                <Copy className="h-3.5 w-3.5" />
              </Button>
              <a href={session.zoom_start_url || session.zoom_join_url} target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="h-8 gap-1.5 text-xs">
                  <Video className="h-3.5 w-3.5" /> Start
                </Button>
              </a>
            </>
          ) : (
            <Badge variant="secondary" className="text-xs">No Zoom</Badge>
          )}
        </div>
      </div>
    </div>
  );
}

function SignupsOverview({ signups }: { signups: Signup[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();

  if (signups.length === 0) return null;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="outline" className="w-full justify-between gap-2">
          <span className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" />
            All Enrollments ({signups.length})
          </span>
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2">
        <Card>
          <CardContent className="pt-4">
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {signups.map((signup) => (
                <SignupRow key={signup.id} signup={signup} />
              ))}
            </div>
          </CardContent>
        </Card>
      </CollapsibleContent>
    </Collapsible>
  );
}

function SignupRow({ signup }: { signup: Signup }) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(signup.name || "");
  const [editEmail, setEditEmail] = useState(signup.email);
  const [editProvider, setEditProvider] = useState(signup.provider_type || "");
  const [editPhase, setEditPhase] = useState(signup.current_phase || "");

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase
        .from("group_coaching_signups" as any)
        .update({
          name: editName || null,
          email: editEmail,
          provider_type: editProvider || null,
          current_phase: editPhase || null,
        })
        .eq("id", signup.id) as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coachingSignups"] });
      toast({ title: "Enrollment updated" });
      setIsEditing(false);
    },
    onError: (e) => {
      toast({ title: "Error updating", description: e.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase
        .from("group_coaching_signups" as any)
        .delete()
        .eq("id", signup.id) as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coachingSignups"] });
      toast({ title: "Enrollment deleted" });
    },
    onError: (e) => {
      toast({ title: "Error deleting", description: e.message, variant: "destructive" });
    },
  });

  if (isEditing) {
    return (
      <div className="p-3 rounded-md border border-primary/30 bg-muted/20 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">Name</Label>
            <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="mt-1 h-8 text-sm" />
          </div>
          <div>
            <Label className="text-xs">Email</Label>
            <Input value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="mt-1 h-8 text-sm" />
          </div>
          <div>
            <Label className="text-xs">Provider Type</Label>
            <Input value={editProvider} onChange={(e) => setEditProvider(e.target.value)} className="mt-1 h-8 text-sm" placeholder="e.g. agency" />
          </div>
          <div>
            <Label className="text-xs">Phase</Label>
            <Input value={editPhase} onChange={(e) => setEditPhase(e.target.value)} className="mt-1 h-8 text-sm" placeholder="e.g. fast-start" />
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="h-7 gap-1 text-xs" onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
            Save
          </Button>
          <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={() => setIsEditing(false)}>
            <X className="h-3 w-3" /> Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 p-2.5 rounded-md bg-muted/40 text-sm group">
      <div className="min-w-0">
        <p className="font-medium truncate">{signup.name || "—"}</p>
        <p className="text-xs text-muted-foreground truncate">{signup.email}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {signup.provider_type && (
          <Badge variant="secondary" className="text-xs">{signup.provider_type}</Badge>
        )}
        <span className="text-xs text-muted-foreground">
          {format(new Date(signup.created_at), "MMM d")}
        </span>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setIsEditing(true)}>
            <Pencil className="h-3 w-3" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive">
                <Trash2 className="h-3 w-3" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete enrollment?</AlertDialogTitle>
                <AlertDialogDescription>
                  Remove {signup.name || signup.email} from the enrollment list? This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => deleteMutation.mutate()} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}
