import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Plug,
  FileSearch,
  History,
  RefreshCw,
  Plus,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Loader2,
  Trash2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Cloud,
  FileCheck,
  Link2,
  ScanSearch,
  ShieldAlert,
  FolderTree,
  AlertTriangle,
  Clock,
  UserCheck,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";

type EvidenceSource = {
  id: string;
  connector_type: string;
  display_name: string;
  status: string;
  last_synced_at: string | null;
  last_error: string | null;
  created_at: string;
};

type EvidenceItem = {
  id: string;
  source_id: string;
  file_name: string;
  mime_type: string | null;
  captured_at: string | null;
  control_ids: string[];
  ai_suggested_controls: Array<{ id: string; confidence: number; reason: string }>;
  ai_summary: string | null;
  ai_confidence: number | null;
  status: string;
  external_url: string | null;
  created_at: string;
};

type EvidenceRun = {
  id: string;
  source_id: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  items_added: number;
  error: string | null;
};

const CONNECTOR_OPTIONS = [
  { value: "google_drive", label: "Google Drive", needsConnection: true },
  { value: "microsoft_onedrive", label: "Microsoft OneDrive", needsConnection: true },
  { value: "aws_s3", label: "AWS S3", needsConnection: true },
  { value: "google_mail", label: "Gmail (training receipts)", needsConnection: true },
  { value: "manual", label: "Manual Upload (placeholder)", needsConnection: false },
];

export default function EvidenceLibraryPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [sources, setSources] = useState<EvidenceSource[]>([]);
  const [items, setItems] = useState<EvidenceItem[]>([]);
  const [runs, setRuns] = useState<EvidenceRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newType, setNewType] = useState("google_drive");
  const [newName, setNewName] = useState("");

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [s, i, r] = await Promise.all([
      supabase.from("evidence_sources").select("*").order("created_at", { ascending: false }),
      supabase.from("evidence_items").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("evidence_runs").select("*").order("started_at", { ascending: false }).limit(50),
    ]);
    if (s.data) setSources(s.data as unknown as EvidenceSource[]);
    if (i.data) setItems(i.data as unknown as EvidenceItem[]);
    if (r.data) setRuns(r.data as unknown as EvidenceRun[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!authLoading && user) loadAll();
  }, [authLoading, user, loadAll]);

  const addSource = async () => {
    if (!user || !newName.trim()) {
      toast.error("Please enter a display name");
      return;
    }
    const { error } = await supabase.from("evidence_sources").insert({
      user_id: user.id,
      connector_type: newType,
      display_name: newName.trim(),
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Source added");
    setAddOpen(false);
    setNewName("");
    loadAll();
  };

  const syncSource = async (sourceId: string) => {
    setSyncing(sourceId);
    try {
      const { data, error } = await supabase.functions.invoke("evidence-collector", {
        body: { source_id: sourceId },
      });
      if (error) throw error;
      toast.success(`Synced — ${data?.items_added ?? 0} new items`);
      loadAll();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Sync failed";
      toast.error(msg);
    } finally {
      setSyncing(null);
    }
  };

  const deleteSource = async (id: string) => {
    if (!confirm("Remove this source and all its evidence items?")) return;
    const { error } = await supabase.from("evidence_sources").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Source removed");
    loadAll();
  };

  const approveItem = async (id: string) => {
    const { error } = await supabase
      .from("evidence_items")
      .update({ status: "approved" })
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Approved");
    loadAll();
  };

  const dismissItem = async (id: string) => {
    const { error } = await supabase
      .from("evidence_items")
      .update({ status: "dismissed" })
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    loadAll();
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-xl text-center">
        <ShieldCheck className="h-12 w-12 text-primary mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Sign in to use Evidence Library</h1>
        <p className="text-muted-foreground mb-6">
          Connect cloud sources and let FocusOS auto-classify compliance evidence.
        </p>
        <Button onClick={() => navigate("/auth")}>Sign in</Button>
      </div>
    );
  }

  const sourceById = (id: string) => sources.find((s) => s.id === id);

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <PageHeader
        title="Evidence Library"
        subtitle="Connect cloud sources. We collect, classify, and map evidence to OAC, HIPAA & SOC 2 controls automatically."
        icon={ShieldCheck}
        phase="sustain"
        badge={
          <Badge variant="outline" className="border-violet-300 text-violet-700">
            <Sparkles className="h-3 w-3 mr-1" />
            AI-Classified
          </Badge>
        }
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Source
          </Button>
        }
      />

      <EvidenceOverviewSection />

      <Tabs defaultValue="sources" className="mt-6">

        <TabsList>
          <TabsTrigger value="sources">
            <Plug className="h-4 w-4 mr-2" /> Sources ({sources.length})
          </TabsTrigger>
          <TabsTrigger value="evidence">
            <FileSearch className="h-4 w-4 mr-2" /> Evidence ({items.length})
          </TabsTrigger>
          <TabsTrigger value="runs">
            <History className="h-4 w-4 mr-2" /> Sync History ({runs.length})
          </TabsTrigger>
        </TabsList>

        {/* SOURCES */}
        <TabsContent value="sources" className="mt-4">
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
          ) : sources.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Plug className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-1">No sources connected yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add a cloud source to start auto-collecting evidence.
                </p>
                <Button onClick={() => setAddOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" /> Add Your First Source
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {sources.map((s) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="text-base">{s.display_name}</CardTitle>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {CONNECTOR_OPTIONS.find((c) => c.value === s.connector_type)?.label ??
                              s.connector_type}
                          </p>
                        </div>
                        <Badge
                          variant={s.status === "active" ? "default" : "destructive"}
                          className="capitalize"
                        >
                          {s.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground mb-3">
                        Last sync:{" "}
                        {s.last_synced_at
                          ? formatDistanceToNow(new Date(s.last_synced_at), { addSuffix: true })
                          : "Never"}
                      </p>
                      {s.last_error && (
                        <p className="text-xs text-destructive mb-3 break-words">
                          Error: {s.last_error}
                        </p>
                      )}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => syncSource(s.id)}
                          disabled={syncing === s.id}
                        >
                          {syncing === s.id ? (
                            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                          ) : (
                            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                          )}
                          Sync Now
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteSource(s.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* EVIDENCE */}
        <TabsContent value="evidence" className="mt-4">
          {items.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No evidence yet. Add a source and click <strong>Sync Now</strong>.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {items.map((it) => {
                const src = sourceById(it.source_id);
                const topControl = it.ai_suggested_controls?.[0];
                return (
                  <Card key={it.id}>
                    <CardContent className="py-3">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium truncate">{it.file_name}</p>
                            {it.external_url && (
                              <a
                                href={it.external_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-primary hover:underline inline-flex items-center"
                              >
                                Open <ExternalLink className="h-3 w-3 ml-0.5" />
                              </a>
                            )}
                            <Badge
                              variant={it.status === "approved" ? "default" : "secondary"}
                              className="capitalize text-xs"
                            >
                              {it.status.replace("_", " ")}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {src?.display_name ?? "—"} ·{" "}
                            {formatDistanceToNow(new Date(it.created_at), { addSuffix: true })}
                          </p>
                          {it.ai_summary && (
                            <p className="text-sm text-foreground mt-2 italic">
                              <Sparkles className="h-3 w-3 inline mr-1 text-violet-500" />
                              {it.ai_summary}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {(it.control_ids?.length
                              ? it.control_ids
                              : topControl
                              ? [topControl.id]
                              : []
                            ).map((cid) => (
                              <Badge key={cid} variant="outline" className="text-xs">
                                {cid}
                              </Badge>
                            ))}
                            {topControl?.confidence != null && (
                              <Badge variant="outline" className="text-xs text-muted-foreground">
                                {Math.round(topControl.confidence * 100)}% confident
                              </Badge>
                            )}
                          </div>
                        </div>
                        {it.status === "pending_review" && (
                          <div className="flex gap-1.5 shrink-0">
                            <Button size="sm" onClick={() => approveItem(it.id)}>
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => dismissItem(it.id)}>
                              Dismiss
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* RUNS */}
        <TabsContent value="runs" className="mt-4">
          {runs.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No sync runs yet.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {runs.map((r) => {
                const src = sourceById(r.source_id);
                return (
                  <Card key={r.id}>
                    <CardContent className="py-3 flex items-center justify-between gap-3 flex-wrap">
                      <div>
                        <p className="font-medium">{src?.display_name ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(r.started_at), { addSuffix: true })}
                          {r.error && (
                            <span className="text-destructive ml-2">· {r.error}</span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            r.status === "succeeded"
                              ? "default"
                              : r.status === "failed"
                              ? "destructive"
                              : "secondary"
                          }
                          className="capitalize"
                        >
                          {r.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          +{r.items_added} items
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Evidence Source</DialogTitle>
            <DialogDescription>
              Pick a connector type. Cloud sources require the connection to be linked in
              workspace settings.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label>Connector Type</Label>
              <Select value={newType} onValueChange={setNewType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONNECTOR_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Display Name</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Agency Drive — Compliance folder"
                maxLength={200}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={addSource}>Add Source</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Overview + Demo Data section
// ──────────────────────────────────────────────────────────────────────────────

const DEMO_SOURCES = [
  { name: "Google Drive — Policies", type: "Google Drive", status: "Connected", items: 47, lastSync: "12 min ago" },
  { name: "Dropbox — HR Files", type: "Dropbox", status: "Connected", items: 23, lastSync: "1 hr ago" },
  { name: "OneDrive — Training Records", type: "OneDrive", status: "Syncing", items: 18, lastSync: "just now" },
];

const DEMO_EVIDENCE = [
  { file: "HIPAA-Privacy-Policy-v3.pdf", control: "HIPAA §164.530", framework: "HIPAA", classified: "Policy", confidence: 0.96 },
  { file: "Annual-MUI-Analysis-CY2025.pdf", control: "OAC 5123-17-02(K)", framework: "OAC", classified: "Annual Report", confidence: 0.94 },
  { file: "DSP-Training-Roster-Q1.xlsx", control: "OAC 5123-2-09", framework: "OAC", classified: "Training Log", confidence: 0.91 },
  { file: "Incident-Response-Plan.docx", control: "SOC 2 CC7.3", framework: "SOC 2", classified: "Procedure", confidence: 0.89 },
  { file: "Background-Check-Log.csv", control: "OAC 5123-2-02", framework: "OAC", classified: "Background Check", confidence: 0.93 },
];

const DEMO_EVIDENCE = [
  { file: "HIPAA-Privacy-Policy-v3.pdf", control: "HIPAA §164.530", framework: "HIPAA", classified: "Policy", confidence: 0.96 },
  { file: "Annual-MUI-Analysis-CY2025.pdf", control: "OAC 5123-17-02(K)", framework: "OAC", classified: "Annual Report", confidence: 0.94 },
  { file: "DSP-Training-Roster-Q1.xlsx", control: "OAC 5123-2-09", framework: "OAC", classified: "Training Log", confidence: 0.91 },
  { file: "Incident-Response-Plan.docx", control: "SOC 2 CC7.3", framework: "SOC 2", classified: "Procedure", confidence: 0.89 },
  { file: "Background-Check-Log.csv", control: "OAC 5123-2-02", framework: "OAC", classified: "Background Check", confidence: 0.93 },
];

const EVIDENCE_SCENARIOS = [
  {
    icon: AlertTriangle,
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-600",
    title: "Surprise DODD site visit",
    scenario: "A surveyor calls Monday morning and will be on-site Wednesday to review your last 12 months of MUI documentation.",
    without: "Two days of digging through Google Drive, email threads, and shared folders. Hope nothing is missing.",
    with: "Open Evidence → filter by OAC 5123-17-02 → export ZIP. Surveyor packet ready in under 5 minutes with a control-to-evidence index PDF.",
    tags: ["OAC 5123-17-02", "Site review"],
  },
  {
    icon: Clock,
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-600",
    title: "Annual training came due",
    scenario: "It is January and you need proof every DSP completed the 8 required annual trainings last year.",
    without: "Chase 14 staff members for certificates. Some forward old PDFs, some never reply.",
    with: "Training Log evidence is auto-collected from your LMS. Gap alert flagged 2 missing certs in November — you fixed it then, not now.",
    tags: ["OAC 5123-2-09", "Training"],
  },
  {
    icon: UserCheck,
    iconBg: "bg-sky-500/10",
    iconColor: "text-sky-600",
    title: "New hire personnel file",
    scenario: "HR onboards a new DSP — BCI, FBI, abuser registry, MVR, TB test, I-9, signed handbook.",
    without: "Paper folder in a cabinet. Half the docs scanned, half not. Audit risk on day one.",
    with: "Each artifact is auto-classified and linked to the employee record. A green checkmark appears on the personnel-file control only when all 7 are present.",
    tags: ["OAC 5123-2-02", "HR"],
  },
  {
    icon: FileText,
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-600",
    title: "Plan of Correction (POC) response",
    scenario: "DODD issued a citation. You have 30 days to produce updated policy, retraining records, and a corrective action memo.",
    without: "Rebuild the evidence trail from scratch under deadline pressure.",
    with: "POC Helper pulls linked policy revisions + training sign-offs directly from the Library and drops them into the response template.",
    tags: ["POC", "Citation response"],
  },
  {
    icon: ShieldAlert,
    iconBg: "bg-orange-500/10",
    iconColor: "text-orange-600",
    title: "Stale evidence alert",
    scenario: "Your bloodborne pathogen training expires every 12 months. You forgot to renew for 3 DSPs.",
    without: "Discover it during a site visit — automatic citation.",
    with: "Red gap flag on the Compliance dashboard 30 days before expiration. Email reminder routes to the assigned owner.",
    tags: ["Retention", "Auto-alert"],
  },
  {
    icon: FileCheck,
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600",
    title: "SOC 2 / HIPAA dual export",
    scenario: "Your enterprise client requests SOC 2 Type II evidence and your BAA partner requests a HIPAA risk-assessment packet — same week.",
    without: "Two separate scrambles. Duplicate work assembling the same artifacts twice.",
    with: "One library, two exports. Pick the framework, click Export — each artifact maps to the right control automatically.",
    tags: ["SOC 2", "HIPAA"],
  },
];

function EvidenceOverviewSection() {
  const [open, setOpen] = useState(true);
  const [showDemo, setShowDemo] = useState(false);

  const steps = [
    { icon: Plug, title: "1. Connect a source", body: "Click Add Source and link Google Drive, Dropbox, OneDrive, or S3. We use read-only OAuth — no files leave your tenant." },
    { icon: Cloud, title: "2. Initial sync", body: "FocusOS scans shared folders for policies, training rosters, incident logs, signed consents, and more. Typical first sync: 2–5 minutes per 100 files." },
    { icon: ScanSearch, title: "3. AI classification", body: "Each file is tagged with a document type (Policy, Training Log, BSP, MUI Report, etc.) and mapped to one or more OAC, HIPAA, or SOC 2 controls." },
    { icon: Link2, title: "4. Auto-link to controls", body: "When a surveyor or Mock Audit asks \"Show me your Annual MUI Analysis,\" the file is already linked — one click, no scrambling." },
    { icon: ShieldAlert, title: "5. Gap alerts", body: "If a required control has no evidence (or evidence is stale beyond its retention window), you get a red flag on the Compliance dashboard." },
    { icon: FileCheck, title: "6. Audit export", body: "Generate a single ZIP per framework (OAC site review, HIPAA risk assessment, SOC 2 Type II) with every linked artifact + a control-to-evidence index PDF." },
  ];

  return (
    <Card className="mt-6 border-primary/20">
      <CardHeader className="pb-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-start justify-between gap-3 text-left"
        >
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <FolderTree className="h-5 w-5 text-primary" />
              How the Evidence Library works
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Auto-collect, AI-classify, and audit-package your compliance artifacts. Tap to {open ? "collapse" : "expand"}.
            </p>
          </div>
          {open ? (
            <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground mt-1" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground mt-1" />
          )}
        </button>
      </CardHeader>

      {open && (
        <CardContent className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((s, i) => (
              <div key={i} className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10">
                    <s.icon className="h-4 w-4 text-primary" />
                  </span>
                  <p className="font-medium text-sm text-foreground">{s.title}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border bg-accent/30 p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-primary" />
                <p className="font-semibold text-sm text-foreground">Demo data — see it in action</p>
              </div>
              <Button size="sm" variant={showDemo ? "secondary" : "default"} onClick={() => setShowDemo((v) => !v)}>
                {showDemo ? "Hide demo" : "Show demo"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Sample sources, AI-classified files, and control mappings — exactly what you'll see after connecting your first source.
            </p>

            {showDemo && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">Connected sources (sample)</p>
                  <div className="grid gap-2 md:grid-cols-3">
                    {DEMO_SOURCES.map((src) => (
                      <div key={src.name} className="rounded-md border bg-background p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Cloud className="h-4 w-4 text-primary" />
                          <p className="text-xs font-medium text-foreground truncate">{src.name}</p>
                        </div>
                        <p className="text-[10px] text-muted-foreground">{src.type}</p>
                        <div className="flex items-center justify-between mt-2">
                          <Badge variant="outline" className="text-[10px]">
                            {src.status === "Connected" ? (
                              <CheckCircle2 className="h-2.5 w-2.5 mr-1 text-emerald-500" />
                            ) : (
                              <RefreshCw className="h-2.5 w-2.5 mr-1 animate-spin" />
                            )}
                            {src.status}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">{src.items} files</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1">Synced {src.lastSync}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">Auto-classified evidence (sample)</p>
                  <div className="rounded-md border bg-background overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-muted/50 text-muted-foreground">
                        <tr>
                          <th className="text-left p-2 font-medium">File</th>
                          <th className="text-left p-2 font-medium">Classified as</th>
                          <th className="text-left p-2 font-medium">Mapped control</th>
                          <th className="text-left p-2 font-medium">Framework</th>
                          <th className="text-right p-2 font-medium">Confidence</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DEMO_EVIDENCE.map((e) => (
                          <tr key={e.file} className="border-t">
                            <td className="p-2 text-foreground truncate max-w-[180px]">{e.file}</td>
                            <td className="p-2 text-muted-foreground">{e.classified}</td>
                            <td className="p-2 text-muted-foreground font-mono text-[11px]">{e.control}</td>
                            <td className="p-2">
                              <Badge variant="outline" className="text-[10px]">{e.framework}</Badge>
                            </td>
                            <td className="p-2 text-right">
                              <span className={e.confidence >= 0.9 ? "text-emerald-600 font-medium" : "text-amber-600 font-medium"}>
                                {Math.round(e.confidence * 100)}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2">
                    Files below 85% confidence are queued for human review on the Evidence tab.
                  </p>
                </div>

                <div className="rounded-md border bg-background p-3">
                  <p className="text-xs font-semibold text-foreground mb-1">Try it yourself</p>
                  <ol className="text-xs text-muted-foreground space-y-1 list-decimal pl-4">
                    <li>Click <span className="font-medium text-foreground">+ Add Source</span> at the top of the page.</li>
                    <li>Pick a connector (Google Drive is the fastest test) and authorize read-only access.</li>
                    <li>Wait ~2 minutes — files appear under the Evidence tab as they're classified.</li>
                    <li>Open Mock Audit → any required artifact already in the Library will auto-attach.</li>
                  </ol>
                </div>
              </div>
            )}
          </div>

          {/* Examples & Scenarios */}
          <div className="rounded-lg border bg-background p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <p className="font-semibold text-sm text-foreground">Examples &amp; scenarios</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Real moments where the Evidence Library saves hours — or saves a citation.
            </p>

            <div className="grid gap-3 md:grid-cols-2">
              {EVIDENCE_SCENARIOS.map((sc) => (
                <div key={sc.title} className="rounded-md border bg-muted/20 p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full ${sc.iconBg}`}>
                      <sc.icon className={`h-4 w-4 ${sc.iconColor}`} />
                    </span>
                    <p className="text-sm font-semibold text-foreground">{sc.title}</p>
                  </div>
                  <div className="text-xs space-y-1.5">
                    <p><span className="font-medium text-foreground">Scenario:</span> <span className="text-muted-foreground">{sc.scenario}</span></p>
                    <p><span className="font-medium text-foreground">Without the Library:</span> <span className="text-muted-foreground">{sc.without}</span></p>
                    <p><span className="font-medium text-emerald-700 dark:text-emerald-400">With the Library:</span> <span className="text-muted-foreground">{sc.with}</span></p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {sc.tags.map((t) => (
                        <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
