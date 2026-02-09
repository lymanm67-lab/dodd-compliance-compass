import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { createZoomMeeting } from "@/hooks/useMeetingScheduler";
import {
  Video,
  Plus,
  Loader2,
  Calendar,
  Clock,
  ExternalLink,
  Copy,
  CheckCircle2,
  Users,
} from "lucide-react";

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

export function GroupCoachingSessionManager() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [cohortName, setCohortName] = useState("Cohort 1");
  const [weekNumber, setWeekNumber] = useState(1);
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("19:00");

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

  const createSession = useMutation({
    mutationFn: async () => {
      if (!sessionTitle || !sessionDate) {
        throw new Error("Please fill in session title and date");
      }

      // Calculate duration
      const [sh, sm] = startTime.split(":").map(Number);
      const [eh, em] = endTime.split(":").map(Number);
      const duration = (eh * 60 + em) - (sh * 60 + sm);

      if (duration <= 0) throw new Error("End time must be after start time");

      // Auto-create Zoom meeting
      const zoomTopic = `FocusOS Group Coaching - ${cohortName} - Week ${weekNumber}: ${sessionTitle}`;
      const startDateTime = `${sessionDate}T${startTime}:00`;
      
      const zoom = await createZoomMeeting({
        topic: zoomTopic,
        start_time: startDateTime,
        duration,
        agenda: `Group coaching session for ${cohortName}. Week ${weekNumber}: ${sessionTitle}`,
      });

      // Insert session
      const { data, error } = await (supabase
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
        })
        .select()
        .single() as any);

      if (error) throw error;
      return data;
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
            Create sessions with auto-generated Zoom links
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
                <Input
                  value={cohortName}
                  onChange={(e) => setCohortName(e.target.value)}
                  placeholder="Cohort 1"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Week #</Label>
                <Input
                  type="number"
                  min={1}
                  max={12}
                  value={weekNumber}
                  onChange={(e) => setWeekNumber(parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-xs">Session Title</Label>
                <Input
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  placeholder="e.g. Getting Started with DODD Compliance"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Date</Label>
                <Input
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label className="text-xs">Start</Label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div className="flex-1">
                  <Label className="text-xs">End</Label>
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button
                onClick={() => createSession.mutate()}
                disabled={createSession.isPending}
                size="sm"
                className="gap-1.5"
              >
                {createSession.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Video className="h-3.5 w-3.5" />
                    Create with Zoom
                  </>
                )}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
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
              <SessionCard key={session.id} session={session} onCopyLink={copyLink} />
            ))}
          </div>
        )}
      </div>

      {/* Past sessions */}
      {pastSessions.length > 0 && (
        <div>
          <Separator className="mb-4" />
          <h3 className="font-semibold text-sm mb-3 text-muted-foreground">
            Past Sessions ({pastSessions.length})
          </h3>
          <div className="space-y-2 opacity-70">
            {pastSessions.map((session) => (
              <SessionCard key={session.id} session={session} onCopyLink={copyLink} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SessionCard({ session, onCopyLink }: { session: CoachingSession; onCopyLink: (url: string) => void }) {
  return (
    <div className="border rounded-lg p-4 bg-card hover:bg-muted/30 transition-colors">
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
              {session.start_time.slice(0, 5)} - {session.end_time.slice(0, 5)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {session.zoom_join_url ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => onCopyLink(session.zoom_join_url!)}
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
              <a href={session.zoom_start_url || session.zoom_join_url} target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="h-8 gap-1.5 text-xs">
                  <Video className="h-3.5 w-3.5" />
                  Start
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
