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
