import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useVideoWorker, VideoApp, VideoProvider, ScriptResult, VideoRequest } from "@/hooks/useVideoWorker";
import { useStoryboard } from "@/hooks/useStoryboard";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Video, Wand2, Play, Download, RefreshCw, AlertTriangle, CheckCircle, Clock, XCircle, FileText, RotateCcw, Settings, Plus, Trash2, ImagePlus, Upload, Sparkles, Clapperboard, Youtube } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { ImageToVideoForm } from "@/components/video/ImageToVideoForm";
import { YouTubeUploadDialog } from "@/components/video/YouTubeUploadDialog";
import { VideoUploadEditor } from "@/components/video/VideoUploadEditor";
import { AIImageGenerator } from "@/components/video/AIImageGenerator";
import { StoryboardCreator } from "@/components/video/storyboard/StoryboardCreator";
import { StoryboardTimeline } from "@/components/video/storyboard/StoryboardTimeline";
import { StoryboardChat } from "@/components/video/storyboard/StoryboardChat";
import { StudioTTSNavigation } from "@/components/video/StudioTTSNavigation";
import { useStudioDemo, StudioDemoBanner, StudioDemoToggle } from "@/components/video/StudioDemoMode";

const COMPASS_TEMPLATES = [
  { value: "micro_training", label: "Micro Training (60-90s)" },
  { value: "policy_update", label: "Policy Update Brief (60s)" },
  { value: "evidence_walkthrough", label: "Evidence Pack Walkthrough (2min)" },
];

const FOCUSOS_TEMPLATES = [
  { value: "sop_walkthrough", label: "SOP Walkthrough (60-90s)" },
  { value: "checklist_review", label: "Checklist Review (60s)" },
  { value: "audit_prep", label: "Audit Prep Brief (2-3min)" },
  { value: "staff_onboarding", label: "Staff Onboarding Clip (60s)" },
  { value: "policy_explainer", label: "Policy Explainer (2-3min)" },
  { value: "incident_response", label: "Incident Response Training (90s)" },
  { value: "client_rights", label: "Client Rights Overview (60-90s)" },
  { value: "med_admin", label: "Medication Administration (2min)" },
  { value: "safety_drill", label: "Safety Drill Walkthrough (90s)" },
  { value: "supervisor_tip", label: "Supervisor Quick Tip (30-60s)" },
  { value: "documentation_guide", label: "Documentation Best Practices (2min)" },
  { value: "evv_training", label: "EVV System Training (60-90s)" },
];

const REPLICATE_MODELS = [
  { value: "wan-ai/wan2.1-t2v-14b", label: "Wan 2.1 (default)" },
  { value: "minimax/video-01", label: "MiniMax Video-01" },
  { value: "tencent/hunyuan-video", label: "Tencent HunyuanVideo" },
  { value: "luma/ray", label: "Luma Ray" },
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

function VideoRequestForm({ onSubmit, generating, onGenerateVideo }: { onSubmit: (data: any) => void; generating: boolean; onGenerateVideo: (data: any) => void }) {
  const [app, setApp] = useState<VideoApp>("focusos");
  const [template, setTemplate] = useState("");
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("");
  const [notes, setNotes] = useState("");
  const [script, setScript] = useState("");
  const [scriptResult, setScriptResult] = useState<ScriptResult | null>(null);
  const [mode, setMode] = useState<"ai" | "manual">("ai");
  const [provider, setProvider] = useState<VideoProvider>("full-production");
  const [modelId, setModelId] = useState("wan-ai/wan2.1-t2v-14b");
  const [outputDimensions, setOutputDimensions] = useState("1920x1080");
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);

  const { generateScript } = useVideoWorker();
  const templates = FOCUSOS_TEMPLATES;

  const handleGenerateScript = async () => {
    setIsGeneratingScript(true);
    try {
      const result = await generateScript({ app, template, topic, audience: audience || undefined, tone: tone || undefined, notes: notes || undefined });
      if (result) {
        setScriptResult(result);
        setScript(result.script);
      }
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const buildPayload = () => {
    const [width, height] = outputDimensions.split("x").map(Number);
    const autoAspectRatio = height > width ? "9:16" : width === height ? "1:1" : "16:9";
    return {
      app, template, title: scriptResult?.title || topic, script,
      scene_plan: scriptResult?.scene_plan || null,
      duration_seconds: app === "compass" ? 60 : 30,
      aspect_ratio: autoAspectRatio,
      output_width: width,
      output_height: height,
      tone: tone || null, audience: audience || null,
      cta: scriptResult?.cta || null, notes: notes || null,
      provider,
      model_id: modelId,
    };
  };

  const handleSubmit = () => {
    onSubmit(buildPayload());
  };

  const handleGenerateVideoClick = () => {
    onGenerateVideo(buildPayload());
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
          <div className="space-y-2">
            <Label>Provider</Label>
            <Select value={provider} onValueChange={(v) => setProvider(v as VideoProvider)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="full-production">🎬 Full Production (3-5 min, narration + slides)</SelectItem>
                <SelectItem value="wan2.1">🎬 Wan 2.1 (short clip)</SelectItem>
                <SelectItem value="ltx">🎬 LTX-2 Pro (short clip)</SelectItem>
                <SelectItem value="invideo">🎬 InVideo.ai</SelectItem>
                <SelectItem value="shotstack">ShotStack</SelectItem>
                <SelectItem value="replicate">Replicate</SelectItem>
                <SelectItem value="runway">Runway</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {provider === "replicate" && (
          <div className="space-y-2">
            <Label>Model</Label>
            <Select value={modelId} onValueChange={setModelId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {REPLICATE_MODELS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-2">
          <Label>Output Dimensions</Label>
          <Select value={outputDimensions} onValueChange={setOutputDimensions}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1080x1920">9:16 Portrait (1080×1920)</SelectItem>
              <SelectItem value="1920x1080">16:9 Landscape (1920×1080)</SelectItem>
              <SelectItem value="1080x1080">1:1 Square (1080×1080)</SelectItem>
              <SelectItem value="1280x720">HD 720p Landscape (1280×720)</SelectItem>
              <SelectItem value="720x1280">HD 720p Portrait (720×1280)</SelectItem>
              <SelectItem value="640x480">SD 480p (640×480)</SelectItem>
            </SelectContent>
          </Select>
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
          <Button variant={mode === "ai" ? "default" : "outline"} size="sm" onClick={() => setMode("ai")}>
            <Wand2 className="h-4 w-4 mr-1" /> AI Script
          </Button>
          <Button variant={mode === "manual" ? "default" : "outline"} size="sm" onClick={() => setMode("manual")}>
            Manual Script
          </Button>
        </div>

        {mode === "ai" && (
          <div className="space-y-3">
            <Button onClick={handleGenerateScript} disabled={!template || !topic || isGeneratingScript} className="w-full">
              {isGeneratingScript ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}
              {isGeneratingScript ? "AI is writing your script..." : "Generate Script with AI"}
            </Button>
            {scriptResult && (
              <Tabs defaultValue="scenes" className="w-full">
                <TabsList className="w-full grid grid-cols-4">
                  <TabsTrigger value="scenes" className="text-xs gap-1"><Clapperboard className="h-3 w-3" /> Scenes</TabsTrigger>
                  <TabsTrigger value="script" className="text-xs gap-1"><FileText className="h-3 w-3" /> Script</TabsTrigger>
                  <TabsTrigger value="captions" className="text-xs gap-1"><Clock className="h-3 w-3" /> Captions</TabsTrigger>
                  <TabsTrigger value="meta" className="text-xs gap-1"><Sparkles className="h-3 w-3" /> Meta</TabsTrigger>
                </TabsList>

                <TabsContent value="scenes" className="space-y-2 mt-3">
                  {scriptResult.scene_plan?.map((s) => (
                    <div key={s.scene_number} className="rounded-lg border bg-muted/50 p-3 space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge className="text-xs">Scene {s.scene_number}</Badge>
                        <Badge variant="outline" className="text-xs">{s.duration_seconds}s</Badge>
                      </div>
                      <p className="text-xs font-medium">Visual Direction</p>
                      <p className="text-xs text-muted-foreground">{s.visual_description}</p>
                      <p className="text-xs font-medium mt-1">Narration</p>
                      <p className="text-xs text-muted-foreground">{s.narration}</p>
                    </div>
                  ))}
                  {(!scriptResult.scene_plan || scriptResult.scene_plan.length === 0) && (
                    <p className="text-xs text-muted-foreground text-center py-4">No scene plan generated.</p>
                  )}
                </TabsContent>

                <TabsContent value="script" className="mt-3">
                  <Textarea value={script} onChange={(e) => setScript(e.target.value)} placeholder="Your video narration script..." rows={8} />
                </TabsContent>

                <TabsContent value="captions" className="mt-3 space-y-2">
                  <p className="text-xs text-muted-foreground">Auto-generated captions based on your script. Captions will be finalized after video creation.</p>
                  <div className="rounded-lg border bg-muted/50 p-3 space-y-1.5">
                    {scriptResult.scene_plan?.map((s) => (
                      <div key={s.scene_number} className="text-xs border-l-2 border-primary/30 pl-2">
                        <span className="font-medium text-muted-foreground">[{s.duration_seconds}s]</span> {s.narration}
                      </div>
                    )) || <p className="text-xs text-muted-foreground">Captions will be derived from the script.</p>}
                  </div>
                </TabsContent>

                <TabsContent value="meta" className="mt-3 space-y-3">
                  <div className="rounded-lg border bg-muted/50 p-3 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Title</span>
                      <span className="font-medium">{scriptResult.title}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">CTA</span>
                      <span className="font-medium">{scriptResult.cta}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Scenes</span>
                      <span className="font-medium">{scriptResult.scene_plan?.length || 0}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Total Duration</span>
                      <span className="font-medium">{scriptResult.scene_plan?.reduce((sum, s) => sum + s.duration_seconds, 0) || 0}s</span>
                    </div>
                    {scriptResult.citations && scriptResult.citations.length > 0 && (
                      <div className="text-xs space-y-1 pt-1 border-t">
                        <span className="text-muted-foreground font-medium">Citations</span>
                        {scriptResult.citations.map((c, i) => (
                          <p key={i} className="text-muted-foreground truncate">{c}</p>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </div>
        )}

        {mode === "manual" && (
          <div className="space-y-2">
            <Label>Script</Label>
            <Textarea value={script} onChange={(e) => setScript(e.target.value)} placeholder="Your video narration script..." rows={6} />
          </div>
        )}

        <div className="flex gap-2">
          {provider === "full-production" && (
            <Button onClick={handleGenerateVideoClick} disabled={!script || !template || generating} className="flex-1" size="lg">
              {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}
              Produce Full Video (3-5 min)
            </Button>
          )}
          {provider === "invideo" && (
            <Button onClick={handleSubmit} disabled={!script || !template} className="flex-1" size="lg">
              <Video className="h-4 w-4 mr-2" />
              Export to InVideo.ai
            </Button>
          )}
          {provider === "ltx" && (
            <Button onClick={handleGenerateVideoClick} disabled={!script || !template || generating} className="flex-1" size="lg">
              {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}
              Generate Video (LTX-2 Pro)
            </Button>
          )}
          {provider === "wan2.1" && (
            <Button onClick={handleGenerateVideoClick} disabled={!script || !template || generating} className="flex-1" size="lg">
              {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}
              Generate Video (Wan 2.1)
            </Button>
          )}
          {(provider !== "invideo" && provider !== "wan2.1" && provider !== "ltx" && provider !== "full-production") && (
            <Button onClick={handleSubmit} disabled={!script || !template || generating} className="flex-1" size="lg">
              {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Video className="h-4 w-4 mr-2" />}
              Generate Video
            </Button>
          )}
        </div>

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
  const { getSignedUrl, generateTranscript, submitVideoRequest, deleteRequest } = useVideoWorker();
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [generatingCaption, setGeneratingCaption] = useState<string | null>(null);
  const [regenerateId, setRegenerateId] = useState<string | null>(null);
  const [newScript, setNewScript] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handlePlay = async (req: VideoRequest) => {
    if (!req.output_url) return;
    const url = await getSignedUrl(req.output_url);
    if (url) setPlayingUrl(url);
  };

  const handleGenerateCaption = async (reqId: string) => {
    setGeneratingCaption(reqId);
    await generateTranscript(reqId);
    setGeneratingCaption(null);
  };

  const handleRegenerate = async (req: VideoRequest) => {
    const result = await submitVideoRequest({
      app: req.app as any,
      template: req.template,
      title: req.title,
      script: newScript || req.script,
      scene_plan: req.scene_plan,
      duration_seconds: req.duration_seconds,
      aspect_ratio: req.aspect_ratio,
      tone: req.tone || undefined,
      audience: req.audience || undefined,
      cta: req.cta || undefined,
      notes: req.notes || undefined,
      parent_request_id: req.id,
    });
    if (result) {
      setRegenerateId(null);
      setNewScript("");
    }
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
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h4 className="font-medium text-sm truncate">{req.title}</h4>
                  <StatusBadge status={req.status} />
                  <Badge variant="outline" className="text-xs">
                    {req.app === "compass" ? "Compass" : "FocusOS"}
                  </Badge>
                  <Badge variant="outline" className="text-xs">v{req.version}</Badge>
                  {req.parent_request_id && (
                    <Badge variant="secondary" className="text-xs">Revision</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">{req.script?.substring(0, 100)}...</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(req.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-1.5 shrink-0 flex-wrap">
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
                    {!req.transcript && (
                      <Button variant="outline" size="sm" onClick={() => handleGenerateCaption(req.id)}
                        disabled={generatingCaption === req.id}>
                        {generatingCaption === req.id
                          ? <Loader2 className="h-4 w-4 animate-spin" />
                          : <FileText className="h-4 w-4" />}
                      </Button>
                    )}
                    <Dialog open={regenerateId === req.id} onOpenChange={(o) => { if (!o) setRegenerateId(null); }}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => { setRegenerateId(req.id); setNewScript(req.script); }}>
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Regenerate Video (v{req.version + 1})</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-3">
                          <Label>Updated Script</Label>
                          <Textarea value={newScript} onChange={(e) => setNewScript(e.target.value)} rows={8} />
                          <Button className="w-full" onClick={() => handleRegenerate(req)}>
                            <RotateCcw className="h-4 w-4 mr-2" /> Generate New Version
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    {req.output_url && (
                      <YouTubeUploadDialog
                        videoUrl={req.output_url}
                        defaultTitle={req.title}
                        videoRequestId={req.id}
                        trigger={
                          <Button variant="outline" size="sm">
                            <Youtube className="h-4 w-4 text-red-500" />
                          </Button>
                        }
                      />
                    )}
                   </>
                )}
                {deleteConfirmId === req.id ? (
                  <div className="flex gap-1">
                    <Button variant="destructive" size="sm" onClick={async () => { await deleteRequest(req.id); setDeleteConfirmId(null); }}>
                      Confirm
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setDeleteConfirmId(null)}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => setDeleteConfirmId(req.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
            {req.transcript && (
              <div className="mt-3 p-3 rounded border bg-muted/30">
                <p className="text-xs font-medium mb-1 flex items-center gap-1">
                  <FileText className="h-3 w-3" /> Transcript/Captions
                </p>
                <pre className="text-xs text-muted-foreground whitespace-pre-wrap max-h-32 overflow-auto">
                  {req.transcript.substring(0, 500)}{req.transcript.length > 500 ? "..." : ""}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AdminBrandPresets() {
  const [presets, setPresets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [app, setApp] = useState<VideoApp>("compass");
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#1e40af");
  const [fontFamily, setFontFamily] = useState("Inter");

  const fetchPresets = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from("video_brand_presets" as any).select("*").order("created_at", { ascending: false });
    setPresets((data || []) as any[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchPresets(); }, [fetchPresets]);

  const handleCreate = async () => {
    if (!name) return;
    const { error } = await supabase.from("video_brand_presets" as any).insert({
      preset_name: name, app, logo_url: logoUrl || null,
      primary_color: primaryColor, font_family: fontFamily,
    } as any);
    if (error) {
      toast({ title: "Error creating preset", variant: "destructive" });
    } else {
      toast({ title: "Preset created!" });
      setName(""); setLogoUrl("");
      fetchPresets();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from("video_brand_presets" as any).delete().eq("id", id);
    fetchPresets();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" /> Brand Presets
        </CardTitle>
        <CardDescription>Manage logos, colors, and fonts for video branding</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>Preset Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Default Compass Brand" />
          </div>
          <div className="space-y-2">
            <Label>App</Label>
            <Select value={app} onValueChange={(v) => setApp(v as VideoApp)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="compass">Compliance Compass</SelectItem>
                <SelectItem value="focusos">FocusOS™ Content</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Logo URL</Label>
            <Input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="space-y-2">
            <Label>Primary Color</Label>
            <div className="flex gap-2">
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-9 w-12 rounded border" />
              <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="flex-1" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Font Family</Label>
            <Input value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} placeholder="Inter" />
          </div>
        </div>
        <Button onClick={handleCreate} disabled={!name}>
          <Plus className="h-4 w-4 mr-2" /> Create Preset
        </Button>

        {loading ? (
          <div className="flex justify-center py-4"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : (
          <div className="space-y-2">
            {presets.map((p: any) => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded border">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded" style={{ backgroundColor: p.primary_color }} />
                  <div>
                    <p className="text-sm font-medium">{p.preset_name}</p>
                    <p className="text-xs text-muted-foreground">{p.app} · {p.font_family}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
            {presets.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No presets yet.</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AdminContentCards() {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [cardType, setCardType] = useState("sop");
  const [content, setContent] = useState("");
  const [ruleRef, setRuleRef] = useState("");

  const fetchCards = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from("sg_content_cards" as any).select("*").order("created_at", { ascending: false });
    setCards((data || []) as any[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchCards(); }, [fetchCards]);

  const handleCreate = async () => {
    if (!title || !content) return;
    const { error } = await supabase.from("sg_content_cards" as any).insert({
      title, card_type: cardType, content,
      scripture_ref: ruleRef || null,
      approval_status: "pending",
    } as any);
    if (error) {
      toast({ title: "Error creating card", variant: "destructive" });
    } else {
      toast({ title: "Content card created!" });
      setTitle(""); setContent(""); setRuleRef("");
      fetchCards();
    }
  };

  const handleApprove = async (id: string) => {
    await supabase.from("sg_content_cards" as any).update({ approval_status: "approved" } as any).eq("id", id);
    fetchCards();
  };

  const handleReject = async (id: string) => {
    await supabase.from("sg_content_cards" as any).update({ approval_status: "rejected" } as any).eq("id", id);
    fetchCards();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" /> FocusOS™ Content Cards
        </CardTitle>
        <CardDescription>Manage SOPs, checklists, policy references, and training materials for video grounding</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Incident Report SOP" />
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={cardType} onValueChange={setCardType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sop">SOP / Procedure</SelectItem>
                <SelectItem value="checklist">Checklist</SelectItem>
                <SelectItem value="policy">Policy Reference</SelectItem>
                <SelectItem value="training">Training Material</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label>Content</Label>
          <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={3} placeholder="Card content..." />
        </div>
        <div className="space-y-2">
          <Label>Rule / OAC Reference (optional)</Label>
          <Input value={ruleRef} onChange={(e) => setRuleRef(e.target.value)} placeholder="e.g., OAC 5123-2-02" />
        </div>
        <Button onClick={handleCreate} disabled={!title || !content}>
          <Plus className="h-4 w-4 mr-2" /> Create Card
        </Button>

        {loading ? (
          <div className="flex justify-center py-4"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : (
          <div className="space-y-2">
            {cards.map((c: any) => (
              <div key={c.id} className="p-3 rounded border space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-medium">{c.title}</h4>
                    <Badge variant={c.approval_status === "approved" ? "default" : c.approval_status === "rejected" ? "destructive" : "secondary"}>
                      {c.approval_status}
                    </Badge>
                    <Badge variant="outline" className="text-xs">{c.card_type}</Badge>
                  </div>
                  <div className="flex gap-1">
                    {c.approval_status !== "approved" && (
                      <Button variant="outline" size="sm" onClick={() => handleApprove(c.id)}>
                        <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                      </Button>
                    )}
                    {c.approval_status !== "rejected" && (
                      <Button variant="outline" size="sm" onClick={() => handleReject(c.id)}>
                        <XCircle className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{c.content?.substring(0, 120)}{c.content?.length > 120 ? "..." : ""}</p>
                {c.scripture_ref && <p className="text-xs font-medium text-primary">{c.scripture_ref}</p>}
              </div>
            ))}
            {cards.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No content cards yet.</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function VideoWorkerPage() {
  const { user } = useAuth();
  const { hasFeatureAccess } = useSubscription();
  const hasVideoWorkerAccess = hasFeatureAccess("video_worker");
  const hasScriptAccess = hasFeatureAccess("video_script_generation");
  const [activeTab, setActiveTab] = useState("storyboard");
  const [preloadImageUrl, setPreloadImageUrl] = useState<string | null>(null);
  const [videoGenProgress, setVideoGenProgress] = useState<{ requestId: string; status: string; videoUrl?: string; startedAt?: number } | null>(null);
  const [genElapsed, setGenElapsed] = useState(0);
  const { requests, loading, generating, polling, fetchRequests, submitVideoRequest, pollJob } = useVideoWorker();
  const {
    storyboard, chatMessages, generating: sbGenerating, chatLoading,
    generateStoryboard, updateScene, addScene, removeScene, reorderScenes,
    duplicateScene, sendChatMessage, resetStoryboard,
    generateSceneClip, generateAllClips, stitchVideo,
  } = useStoryboard();

  const {
    isDemoActive, toggleDemo, getDemoStoryboard,
    getDemoChatMessages, getDemoLibraryRequests, playWalkthrough,
  } = useStudioDemo();

  // Merge demo data with real data
  const activeStoryboard = isDemoActive ? getDemoStoryboard() : storyboard;
  const activeChatMessages = isDemoActive ? getDemoChatMessages() : chatMessages;
  const activeRequests = isDemoActive ? getDemoLibraryRequests() : requests;

  useEffect(() => {
    if (user) fetchRequests();
  }, [user, fetchRequests]);

  // Polling for video generation progress
  useEffect(() => {
    if (!videoGenProgress || videoGenProgress.status === "completed" || videoGenProgress.status === "failed") return;
    const interval = setInterval(async () => {
      try {
        const { data } = await supabase
          .from("video_requests" as any)
          .select("status, video_url, output_url")
          .eq("id", videoGenProgress.requestId)
          .single();
        if (data) {
          const d = data as any;
          if (d.status === "completed") {
            setVideoGenProgress({ requestId: videoGenProgress.requestId, status: "completed", videoUrl: d.video_url || d.output_url });
            fetchRequests();
            clearInterval(interval);
          } else if (d.status === "failed") {
            setVideoGenProgress({ requestId: videoGenProgress.requestId, status: "failed" });
            toast({ title: "Video Generation Failed", description: "Please try again.", variant: "destructive" });
            clearInterval(interval);
          }
        }
      } catch (err) {
        console.error("Poll error:", err);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [videoGenProgress, fetchRequests]);

  // Elapsed time ticker for progress bar
  useEffect(() => {
    if (!videoGenProgress || videoGenProgress.status !== "processing") {
      setGenElapsed(0);
      return;
    }
    const start = videoGenProgress.startedAt || Date.now();
    const tick = setInterval(() => {
      setGenElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(tick);
  }, [videoGenProgress]);

  const handleGenerateVideo = async (params: any) => {
    const isFullProduction = params.provider === "full-production";
    const functionName = isFullProduction ? "produce-full-video" : "video-studio";
    const bodyPayload = isFullProduction
      ? params
      : { action: "generate_video", ...params };

    // Client-side retry for transient failures (502/429)
    const MAX_CLIENT_RETRIES = 3;
    for (let attempt = 0; attempt <= MAX_CLIENT_RETRIES; attempt++) {
      try {
        if (attempt > 0) {
          const delay = Math.pow(2, attempt) * 3000;
          toast({ title: `Retrying... (${attempt}/${MAX_CLIENT_RETRIES})`, description: `Waiting ${Math.round(delay / 1000)}s before retry.` });
          await new Promise(r => setTimeout(r, delay));
        }
        setVideoGenProgress({ requestId: "", status: "processing", startedAt: Date.now() });
        const { data, error } = await supabase.functions.invoke(functionName, {
          body: bodyPayload,
        });
        if (error) throw error;
        if (data?.error) {
          // If rate limited / concurrency, retry
          if ((data.error.includes("429") || data.error.includes("concurrent") || data.error.includes("Too many")) && attempt < MAX_CLIENT_RETRIES) {
            continue;
          }
          toast({ title: "Generation Failed", description: data.error, variant: "destructive" });
          setVideoGenProgress(null);
          return;
        }

        const desc = isFullProduction
          ? `${data.scene_count || "?"} scenes, ~${Math.round((data.estimated_duration || 0) / 60)} min — rendering via Shotstack`
          : `Generating with ${params.provider || "provider"} — polling every 5 seconds.`;
        toast({ title: "Video Queued! 🎬", description: desc });

        setVideoGenProgress({
          requestId: data.video_request_id || data.render_id || "",
          status: "processing",
          startedAt: Date.now(),
          ...(isFullProduction ? { renderId: data.render_id } : {}),
        });

        // Start polling for full production
        if (isFullProduction && data.render_id) {
          const pollInterval = setInterval(async () => {
            try {
              const { data: pollData } = await supabase.functions.invoke("produce-full-video", {
                body: { action: "poll", render_id: data.render_id, video_request_id: data.video_request_id },
              });
              if (pollData?.status === "completed") {
                clearInterval(pollInterval);
                toast({ title: "Video Ready! 🎉", description: "Your full production video is complete." });
                setVideoGenProgress(null);
                await fetchRequests();
              } else if (pollData?.status === "failed") {
                clearInterval(pollInterval);
                toast({ title: "Video Failed", description: pollData.error || "Rendering failed.", variant: "destructive" });
                setVideoGenProgress(null);
                await fetchRequests();
              }
            } catch (e) {
              console.error("Full production poll error:", e);
            }
          }, 8000);
        }
        return;
      } catch (err: any) {
        console.error(`Generate video error (attempt ${attempt + 1}):`, err);
        if (attempt >= MAX_CLIENT_RETRIES) {
          toast({ title: "Video Generation Failed", description: "All retries exhausted. Please try again later.", variant: "destructive" });
          setVideoGenProgress(null);
        }
      }
    }
  };

  const handlePoll = async (requestId: string) => {
    if (isDemoActive) return;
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

  if (!user && !isDemoActive) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Please sign in to use the Video Worker.</p>
      </div>
    );
  }

  if (!hasVideoWorkerAccess && !isDemoActive) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
        <InPageUpgradeCTA
          featureName="Video Worker Studio"
          requiredTier="enterprise"
        />
        {hasScriptAccess && (
          <div className="text-center max-w-md">
            <p className="text-sm text-muted-foreground">
              Your plan includes <strong>Video Script Generation</strong>. Upgrade to Enterprise for the full video production suite.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Studio Agent | FocusOS™</title>
        <meta name="description" content="Generate training and compliance videos using AI" />
      </Helmet>
      <div className="container max-w-5xl mx-auto py-6 px-4 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">FocusOS™ Studio Agent</h1>
            <p className="text-muted-foreground">Create multi-scene videos with AI-powered storyboarding</p>
          </div>
          <StudioDemoToggle isDemoActive={isDemoActive} onToggle={toggleDemo} />
        </div>

        <StudioDemoBanner isDemoActive={isDemoActive} onToggle={toggleDemo} onPlayWalkthrough={playWalkthrough} />

        <Tabs defaultValue="storyboard" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="storyboard">
              <Clapperboard className="h-3.5 w-3.5 mr-1" /> Storyboard
            </TabsTrigger>
            <TabsTrigger value="create">Create Video</TabsTrigger>
            <TabsTrigger value="image">
              <ImagePlus className="h-3.5 w-3.5 mr-1" /> Image to Video
            </TabsTrigger>
            <TabsTrigger value="upload">
              <Upload className="h-3.5 w-3.5 mr-1" /> Upload & Edit
            </TabsTrigger>
            <TabsTrigger value="images">
              <Sparkles className="h-3.5 w-3.5 mr-1" /> AI Images
            </TabsTrigger>
            <TabsTrigger value="library">
              Library {activeRequests.length > 0 && <Badge variant="secondary" className="ml-1 text-xs">{activeRequests.length}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
          </TabsList>

          <StudioTTSNavigation activeTab={activeTab} />

          <TabsContent value="storyboard" className="mt-4 space-y-4">
            {!isDemoActive && (
              <StoryboardCreator
                onGenerate={generateStoryboard}
                generating={sbGenerating}
                hasStoryboard={!!activeStoryboard}
                onReset={resetStoryboard}
              />
            )}
            {activeStoryboard && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                  <StoryboardTimeline
                    scenes={activeStoryboard.scenes}
                    onUpdateScene={isDemoActive ? () => {} : updateScene}
                    onRemoveScene={isDemoActive ? () => {} : removeScene}
                    onDuplicateScene={isDemoActive ? () => {} : duplicateScene}
                    onAddScene={isDemoActive ? () => {} : addScene}
                    onGenerateClip={isDemoActive ? undefined : generateSceneClip}
                    onGenerateAll={isDemoActive ? undefined : generateAllClips}
                    onStitch={isDemoActive ? undefined : stitchVideo}
                    storyboardStatus={activeStoryboard.status}
                    finalVideoUrl={activeStoryboard.finalVideoUrl}
                  />
                </div>
                <div>
                  <StoryboardChat
                    messages={activeChatMessages}
                    onSend={isDemoActive ? async () => {} : sendChatMessage}
                    loading={isDemoActive ? false : chatLoading}
                  />
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="create" className="mt-4 space-y-4">
            <VideoRequestForm onSubmit={submitVideoRequest} generating={generating} onGenerateVideo={handleGenerateVideo} />
            {videoGenProgress && (
              <Card>
                <CardContent className="py-4 space-y-3">
                  {videoGenProgress.status === "processing" && (() => {
                    const stages = [
                      { label: "Submitting", threshold: 5, icon: "📤" },
                      { label: "Warming up", threshold: 20, icon: "🔥" },
                      { label: "Generating frames", threshold: 55, icon: "🎞️" },
                      { label: "Compositing", threshold: 80, icon: "🎨" },
                      { label: "Finalizing", threshold: 95, icon: "✨" },
                    ];
                    // Smooth easing: fast start, slows toward 95%
                    const t = genElapsed;
                    const pct = t < 10
                      ? (t / 10) * 8                          // 0-8% in first 10s
                      : t < 30
                        ? 8 + ((t - 10) / 20) * 12            // 8-20% in 10-30s
                        : t < 120
                          ? 20 + ((t - 30) / 90) * 35          // 20-55% in 30-120s
                          : t < 210
                            ? 55 + ((t - 120) / 90) * 25       // 55-80% in 120-210s
                            : t < 300
                              ? 80 + ((t - 210) / 90) * 15     // 80-95% in 210-300s
                              : 95;
                    const progress = Math.min(Math.round(pct), 95);
                    const currentStageIdx = stages.reduce((idx, s, i) => progress >= s.threshold ? i : idx, 0);
                    const elapsed = `${Math.floor(t / 60)}:${(t % 60).toString().padStart(2, "0")}`;

                    return (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            <p className="text-sm font-medium">{stages[currentStageIdx].icon} {stages[currentStageIdx].label}...</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-primary">{progress}%</p>
                            <p className="text-xs text-muted-foreground">{elapsed}</p>
                          </div>
                        </div>

                        <Progress value={progress} className="h-3" />

                        <div className="flex justify-between">
                          {stages.map((s, i) => (
                            <div key={s.label} className="flex flex-col items-center gap-1">
                              <div className={`h-3 w-3 rounded-full border-2 transition-colors ${
                                i < currentStageIdx
                                  ? "bg-primary border-primary"
                                  : i === currentStageIdx
                                    ? "bg-primary/50 border-primary animate-pulse"
                                    : "bg-muted border-muted-foreground/30"
                              }`} />
                              <span className={`text-[10px] leading-tight text-center ${
                                i <= currentStageIdx ? "text-foreground font-medium" : "text-muted-foreground"
                              }`}>{s.label}</span>
                            </div>
                          ))}
                        </div>

                        <p className="text-xs text-muted-foreground text-center">Typically takes 2–5 minutes</p>
                      </div>
                    );
                  })()}
                  {videoGenProgress.status === "completed" && videoGenProgress.videoUrl && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <CheckCircle className="h-4 w-4 text-primary" />
                        Video Ready!
                      </div>
                      <video controls className="w-full rounded-lg border" src={videoGenProgress.videoUrl} />
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" asChild>
                          <a href={videoGenProgress.videoUrl} download target="_blank" rel="noreferrer">
                            <Download className="h-4 w-4 mr-1" /> Download
                          </a>
                        </Button>
                      </div>
                    </div>
                  )}
                  {videoGenProgress.status === "failed" && (
                    <div className="flex items-center gap-2 text-sm text-destructive">
                      <XCircle className="h-4 w-4" />
                      Video generation failed. Please try again.
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="image" className="mt-4">
            <ImageToVideoForm onGenerated={fetchRequests} preloadImageUrl={preloadImageUrl} />
          </TabsContent>

          <TabsContent value="upload" className="mt-4">
            <VideoUploadEditor />
          </TabsContent>

          <TabsContent value="images" className="mt-4">
            <AIImageGenerator onSendToVideo={(url) => {
              setPreloadImageUrl(url);
              setActiveTab("image");
            }} />
          </TabsContent>

          <TabsContent value="library" className="mt-4">
            {loading && !isDemoActive ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <VideoLibrary requests={activeRequests} onPoll={handlePoll} polling={polling} />
            )}
          </TabsContent>

          <TabsContent value="admin" className="mt-4 space-y-6">
            <AdminBrandPresets />
            <AdminContentCards />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
