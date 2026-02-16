import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useVideoWorker, VideoApp, ScriptResult, VideoRequest } from "@/hooks/useVideoWorker";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, Video, Wand2, Play, Download, RefreshCw, AlertTriangle, CheckCircle, Clock, XCircle } from "lucide-react";
import { Helmet } from "react-helmet-async";

const COMPASS_TEMPLATES = [
  { value: "micro_training", label: "Micro Training (60-90s)" },
  { value: "policy_update", label: "Policy Update Brief (60s)" },
  { value: "evidence_walkthrough", label: "Evidence Pack Walkthrough (2min)" },
];

const SACRED_TEMPLATES = [
  { value: "objection_short", label: "PROOF Objection Short (30-60s)" },
  { value: "mini_teaching", label: "PROOF Mini Teaching (2-3min)" },
  { value: "conversation_prep", label: "Conversation Prep (60s)" },
  { value: "devotional", label: "Weekly Devotional (60s)" },
];

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { icon: any; variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
    draft: { icon: Clock, variant: "outline", label: "Draft" },
    queued: { icon: Clock, variant: "secondary", label: "Queued" },
    processing: { icon: Loader2, variant: "default", label: "Processing" },
    completed: { icon: CheckCircle, variant: "default", label: "Completed" },
    failed: { icon: XCircle, variant: "destructive", label: "Failed" },
  };
  const c = config[status] || config.draft;
  const Icon = c.icon;
  return (
    <Badge variant={c.variant} className="gap-1">
      <Icon className={`h-3 w-3 ${status === "processing" ? "animate-spin" : ""}`} />
      {c.label}
    </Badge>
  );
}

function VideoRequestForm({ onSubmit, generating }: { onSubmit: (data: any) => void; generating: boolean }) {
  const [app, setApp] = useState<VideoApp>("compass");
  const [template, setTemplate] = useState("");
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("");
  const [notes, setNotes] = useState("");
  const [script, setScript] = useState("");
  const [scriptResult, setScriptResult] = useState<ScriptResult | null>(null);
  const [mode, setMode] = useState<"ai" | "manual">("ai");

  const { generateScript } = useVideoWorker();
  const templates = app === "compass" ? COMPASS_TEMPLATES : SACRED_TEMPLATES;

  const handleGenerateScript = async () => {
    const result = await generateScript({
      app,
      template,
      topic,
      audience: audience || undefined,
      tone: tone || undefined,
      notes: notes || undefined,
    });
    if (result) {
      setScriptResult(result);
      setScript(result.script);
    }
  };

  const handleSubmit = () => {
    onSubmit({
      app,
      template,
      title: scriptResult?.title || topic,
      script,
      scene_plan: scriptResult?.scene_plan || null,
      duration_seconds: app === "compass" ? 60 : 30,
      aspect_ratio: "16:9",
      tone: tone || null,
      audience: audience || null,
      cta: scriptResult?.cta || null,
      notes: notes || null,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="h-5 w-5 text-primary" />
          New Video Request
        </CardTitle>
        <CardDescription>Generate a training or content video using AI</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>App</Label>
            <Select value={app} onValueChange={(v) => { setApp(v as VideoApp); setTemplate(""); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="compass">Compliance Compass</SelectItem>
                <SelectItem value="sacred">Sacred Greeks Life</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Template</Label>
            <Select value={template} onValueChange={setTemplate}>
              <SelectTrigger><SelectValue placeholder="Choose template..." /></SelectTrigger>
              <SelectContent>
                {templates.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Topic / Title</Label>
          <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., How to Organize Your Evidence Binder" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Audience (optional)</Label>
            <Input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="e.g., New DSPs" />
          </div>
          <div className="space-y-2">
            <Label>Tone (optional)</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger><SelectValue placeholder="Select tone..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="friendly">Friendly</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="encouraging">Encouraging</SelectItem>
                <SelectItem value="conversational">Conversational</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Additional Notes (optional)</Label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any specific points to cover..." rows={2} />
        </div>

        <div className="flex gap-2">
          <Button
            variant={mode === "ai" ? "default" : "outline"}
            size="sm"
            onClick={() => setMode("ai")}
          >
            <Wand2 className="h-4 w-4 mr-1" /> AI Script
          </Button>
          <Button
            variant={mode === "manual" ? "default" : "outline"}
            size="sm"
            onClick={() => setMode("manual")}
          >
            Manual Script
          </Button>
        </div>

        {mode === "ai" && (
          <div className="space-y-3">
            <Button onClick={handleGenerateScript} disabled={!template || !topic || generating} className="w-full">
              {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}
              {generating ? "Generating Script..." : "Generate Script with AI"}
            </Button>
            {scriptResult && (
              <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
                <p className="font-semibold text-sm">{scriptResult.title}</p>
                <p className="text-xs text-muted-foreground">CTA: {scriptResult.cta}</p>
                {scriptResult.scene_plan && (
                  <div className="space-y-1">
                    {scriptResult.scene_plan.map((s) => (
                      <div key={s.scene_number} className="text-xs border-l-2 border-primary/30 pl-2">
                        <span className="font-medium">Scene {s.scene_number}</span> ({s.duration_seconds}s): {s.visual_description}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Label>Script {mode === "ai" && scriptResult ? "(editable)" : ""}</Label>
          <Textarea value={script} onChange={(e) => setScript(e.target.value)} placeholder="Your video narration script..." rows={6} />
        </div>

        <Button onClick={handleSubmit} disabled={!script || !template} className="w-full" size="lg">
          <Video className="h-4 w-4 mr-2" />
          Generate Video
        </Button>

        {app === "compass" && (
          <div className="flex items-start gap-2 p-3 rounded-lg border border-destructive/30 bg-destructive/5">
            <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
            <p className="text-xs text-destructive">
              <strong>PHI Guardrail:</strong> Content will be scanned for Protected Health Information. Names, DOBs, Medicaid IDs, SSNs, and addresses will be blocked.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function VideoLibrary({ requests, onPoll, polling }: { requests: VideoRequest[]; onPoll: (id: string) => void; polling: boolean }) {
  const { getSignedUrl } = useVideoWorker();
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  const handlePlay = async (req: VideoRequest) => {
    if (!req.output_url) return;
    const url = await getSignedUrl(req.output_url);
    if (url) setPlayingUrl(url);
  };

  if (requests.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Video className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">No videos yet. Create your first one above!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {playingUrl && (
        <Card>
          <CardContent className="p-4">
            <video src={playingUrl} controls className="w-full rounded-lg max-h-[400px]" />
            <Button variant="outline" size="sm" className="mt-2" onClick={() => setPlayingUrl(null)}>Close Player</Button>
          </CardContent>
        </Card>
      )}
      {requests.map((req) => (
        <Card key={req.id}>
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium text-sm truncate">{req.title}</h4>
                <StatusBadge status={req.status} />
                <Badge variant="outline" className="text-xs">
                  {req.app === "compass" ? "Compass" : "Sacred"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground truncate">{req.script?.substring(0, 100)}...</p>
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(req.created_at).toLocaleDateString()} · v{req.version}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              {(req.status === "queued" || req.status === "processing") && (
                <Button variant="outline" size="sm" onClick={() => onPoll(req.id)} disabled={polling}>
                  <RefreshCw className={`h-4 w-4 ${polling ? "animate-spin" : ""}`} />
                </Button>
              )}
              {req.status === "completed" && req.output_url && (
                <>
                  <Button variant="outline" size="sm" onClick={() => handlePlay(req)}>
                    <Play className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={async () => {
                    const url = await getSignedUrl(req.output_url!);
                    if (url) window.open(url, "_blank");
                  }}>
                    <Download className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function VideoWorkerPage() {
  const { user } = useAuth();
  const { requests, loading, generating, polling, fetchRequests, submitVideoRequest, pollJob } = useVideoWorker();

  useEffect(() => {
    if (user) fetchRequests();
  }, [user, fetchRequests]);

  const handlePoll = async (requestId: string) => {
    // Find job for this request
    const { data: jobs } = await supabase
      .from("video_jobs" as any)
      .select("id")
      .eq("video_request_id", requestId)
      .order("created_at", { ascending: false })
      .limit(1);

    if (jobs?.[0]) {
      await pollJob((jobs[0] as any).id);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Please sign in to use the Video Worker.</p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>AI Video Worker | Compliance Compass</title>
        <meta name="description" content="Generate training and content videos using AI" />
      </Helmet>
      <div className="container max-w-4xl mx-auto py-6 px-4 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">AI Video Worker</h1>
          <p className="text-muted-foreground">Generate micro training, policy updates, and content videos</p>
        </div>

        <Tabs defaultValue="create">
          <TabsList>
            <TabsTrigger value="create">Create Video</TabsTrigger>
            <TabsTrigger value="library">
              Library {requests.length > 0 && <Badge variant="secondary" className="ml-1 text-xs">{requests.length}</Badge>}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="mt-4">
            <VideoRequestForm onSubmit={submitVideoRequest} generating={generating} />
          </TabsContent>

          <TabsContent value="library" className="mt-4">
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <VideoLibrary requests={requests} onPoll={handlePoll} polling={polling} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
