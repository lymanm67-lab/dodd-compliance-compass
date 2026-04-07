import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CheckCircle2, Circle, Copy, GraduationCap, Loader2, Plus, Trophy, Users, Video, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";
import { Helmet } from "react-helmet-async";

interface EnrollmentWithProgress {
  id: string;
  client_name: string | null;
  client_email: string | null;
  invite_code: string;
  status: string;
  current_session: number;
  enrolled_at: string;
  completedTasks: number;
  totalTasks: number;
}

interface ProgramInfo {
  id: string;
  title: string;
  total_sessions: number;
}

export default function CoachingManagerPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [program, setProgram] = useState<ProgramInfo | null>(null);
  const [enrollments, setEnrollments] = useState<EnrollmentWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [narrating, setNarrating] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const guideSteps = [
    { title: "Invite a Client", desc: "Click \"Invite Client\" to enroll a new coaching client. Enter their name and email. When they sign up for FocusOS with that email, they'll automatically see their coaching portal." },
    { title: "Share the Portal Link", desc: "Click \"Copy Portal Link\" to copy the coaching portal URL. Send it to your client so they can access their sessions and homework." },
    { title: "Track Client Progress", desc: "Each client card shows their enrollment status, current session number, and homework completion percentage." },
    { title: "Launch a Coaching Room", desc: "Click \"Open Coaching Room\" on any client card to start a live session with Zoom video, screen sharing, and collaborative notes." },
    { title: "Monitor Homework", desc: "Review each client's homework progress bar to see how many assignments they've completed across all sessions." },
    { title: "Close & Assign Homework", desc: "After each session, mark it complete in the Coaching Room, then assign homework for the next session. Clients will see new assignments in their portal automatically." },
  ];

  const coachingManagerScript = `Welcome to the Coaching Manager. This is your command center for managing coaching clients and tracking their progress through the Agency Launch Accelerator program. Here's how to use it. First, click Invite Client to enroll a new client. Enter their name and email address. When they sign up for FocusOS using that email, they'll automatically see their coaching portal with homework assignments. Second, use the Copy Portal Link button to share the coaching portal URL with clients. Third, each client card shows their enrollment status, current session number, and homework completion progress. Fourth, click Open Coaching Room on any client card to launch a live session with Zoom video, screen sharing, and collaborative notes. Fifth, review each client's homework progress bar to see how many assignments they've completed. Sixth, after each session, mark it complete in the Coaching Room, then assign homework for the next session. Clients will see new assignments in their portal automatically. That's your Coaching Manager overview. Start by inviting your first client.`;

  const toggleNarration = () => {
    setShowGuide(true);
    if (narrating || isSpeaking()) {
      stopSpeaking();
      setNarrating(false);
    } else {
      setNarrating(true);
      speakText(coachingManagerScript);
      const checkInterval = setInterval(() => {
        if (!isSpeaking()) {
          setNarrating(false);
          clearInterval(checkInterval);
        }
      }, 500);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function loadData() {
    try {
      // Get coach's program
      const { data: programs } = await supabase
        .from("coaching_programs")
        .select("*")
        .eq("coach_id", user!.id)
        .eq("is_active", true)
        .limit(1);

      if (!programs || programs.length === 0) {
        setLoading(false);
        return;
      }
      const prog = programs[0] as ProgramInfo;
      setProgram(prog);

      // Get enrollments
      const { data: enrollData } = await supabase
        .from("coaching_enrollments")
        .select("*")
        .eq("coach_id", user!.id)
        .order("enrolled_at", { ascending: false });

      if (!enrollData) {
        setLoading(false);
        return;
      }

      // Get all homework for this program
      const { data: sessionsData } = await supabase
        .from("coaching_sessions")
        .select("id")
        .eq("program_id", prog.id);
      
      const sessionIds = (sessionsData || []).map((s: any) => s.id);
      
      const { data: hwData } = await supabase
        .from("coaching_homework")
        .select("id, session_id")
        .in("session_id", sessionIds.length > 0 ? sessionIds : ["none"]);
      
      const totalTasks = (hwData || []).length;

      // Get progress for each enrollment
      const enriched: EnrollmentWithProgress[] = await Promise.all(
        enrollData.map(async (e: any) => {
          const { data: progData } = await supabase
            .from("coaching_homework_progress")
            .select("completed")
            .eq("enrollment_id", e.id);
          
          const completedTasks = (progData || []).filter((p: any) => p.completed).length;
          
          return {
            ...e,
            completedTasks,
            totalTasks,
          };
        })
      );

      setEnrollments(enriched);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function createInvite() {
    if (!program || !newName || !newEmail) {
      toast.error("Name and email are required");
      return;
    }
    setCreating(true);
    try {
      const inviteCode = `${newName.split(" ")[0].toUpperCase()}-ALA-${Date.now().toString(36).toUpperCase()}`;
      
      const { error } = await supabase.from("coaching_enrollments").insert({
        program_id: program.id,
        client_user_id: "00000000-0000-0000-0000-000000000000",
        coach_id: user!.id,
        invite_code: inviteCode,
        client_name: newName,
        client_email: newEmail,
        status: "active",
        current_session: 1,
      });

      if (error) throw error;

      // Send enrollment invitation email to the client
      const signupUrl = `${window.location.origin}/auth`;
      try {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'coaching-enrollment',
            recipientEmail: newEmail,
            idempotencyKey: `coaching-enroll-${inviteCode}`,
            templateData: { name: newName, signupUrl },
          },
        });
      } catch (emailErr) {
        console.error("Failed to send enrollment email:", emailErr);
      }

      // Send admin notification
      try {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'coaching-enrollment-notification',
            recipientEmail: 'info@focuseddriven.com',
            idempotencyKey: `coaching-enroll-notify-${inviteCode}`,
            templateData: { clientName: newName, clientEmail: newEmail, inviteCode },
          },
        });
      } catch (emailErr) {
        console.error("Failed to send admin notification:", emailErr);
      }
      
      toast.success(`Invite created for ${newName}! Enrollment email sent to ${newEmail}`);
      setNewName("");
      setNewEmail("");
      setInviteOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to create invite");
    } finally {
      setCreating(false);
    }
  }

  function copyPortalLink() {
    const url = `${window.location.origin}/coaching-portal`;
    navigator.clipboard.writeText(url);
    toast.success("Portal link copied!");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!program) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground" />
            <h2 className="text-xl font-semibold">No Coaching Program Found</h2>
            <p className="text-muted-foreground text-sm">
              You don't have an active coaching program set up yet.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Coaching Manager | FocusOS</title>
      </Helmet>
      <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Coaching Manager</h1>
              <p className="text-muted-foreground text-sm">{program.title} · {enrollments.length} client{enrollments.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={toggleNarration} className="gap-2">
              {narrating ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {narrating ? "Stop" : "How to Use"}
            </Button>
            <Button variant="outline" size="sm" onClick={copyPortalLink} className="gap-2">
              <Copy className="h-4 w-4" /> Copy Portal Link
            </Button>
            <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" /> Invite Client
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite New Coaching Client</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Client Name</Label>
                    <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Donika Christian" />
                  </div>
                  <div>
                    <Label>Client Email</Label>
                    <Input value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="client@email.com" type="email" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    When the client signs up for FocusOS using this email, they'll automatically see their coaching portal with homework assignments.
                  </p>
                  <Button onClick={createInvite} disabled={creating} className="w-full">
                    {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Create Enrollment
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Step-by-Step Guide */}
        {showGuide && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">How to Use Coaching Manager</h3>
                <Button variant="ghost" size="sm" onClick={() => { setShowGuide(false); stopSpeaking(); setNarrating(false); }}>
                  ✕
                </Button>
              </div>
              <ol className="space-y-3">
                {guideSteps.map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">{i + 1}</span>
                    <div>
                      <p className="font-medium">{step.title}</p>
                      <p className="text-sm text-muted-foreground">{step.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        )}

        {/* Client Cards */}
        {enrollments.length === 0 ? (
          <Card>
            <CardContent className="pt-8 pb-8 text-center">
              <p className="text-muted-foreground">No clients enrolled yet. Click "Invite Client" to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {enrollments.map((enrollment) => {
              const pct = enrollment.totalTasks > 0 ? Math.round((enrollment.completedTasks / enrollment.totalTasks) * 100) : 0;
              const isLinked = enrollment.id && !enrollment.id.startsWith("00000000");
              
              return (
                <Card key={enrollment.id}>
                  <CardContent className="pt-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <GraduationCap className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{enrollment.client_name || "Unknown"}</h3>
                          <p className="text-sm text-muted-foreground">{enrollment.client_email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={enrollment.status === "active" ? "default" : "secondary"}>
                          {enrollment.status}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          Session {enrollment.current_session}/{program.total_sessions}
                        </Badge>
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                          <Trophy className="h-4 w-4 text-amber-500" />
                          Homework Progress
                        </span>
                        <span className="text-sm font-medium">{enrollment.completedTasks}/{enrollment.totalTasks}</span>
                      </div>
                      <Progress value={pct} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">{pct}% complete</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/coaching-room/${enrollment.id}/${enrollment.current_session}`)}
                        className="mt-3 gap-2"
                      >
                        <Video className="h-4 w-4" /> Open Coaching Room
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
