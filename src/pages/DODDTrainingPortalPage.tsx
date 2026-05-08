import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Upload,
  FileText,
  CheckCircle2,
  Circle,
  Clock,
  ShieldCheck,
  Building2,
  Download,
  StickyNote,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

type Agency = {
  id: string;
  name: string;
  county: string | null;
  status: string;
};

type ActionItem = {
  id: string;
  agency_id: string;
  title: string;
  description: string | null;
  status: "open" | "in_progress" | "blocked" | "done";
  due_date: string | null;
  completed_at: string | null;
};

type Doc = {
  id: string;
  agency_id: string;
  file_name: string;
  file_path: string;
  category: string | null;
  created_at: string;
};

type Note = {
  id: string;
  body: string;
  created_at: string;
  visibility: string;
};

type SnapshotScore = {
  service_line: string;
  domain: string;
  score: number;
  status: "red" | "amber" | "green";
  questions_answered: number;
  questions_total: number;
  last_calculated_at: string;
};

const ACTION_STATUS_META: Record<ActionItem["status"], { label: string; icon: any; cls: string }> = {
  open: { label: "Open", icon: Circle, cls: "text-slate-500" },
  in_progress: { label: "In progress", icon: Clock, cls: "text-amber-600" },
  blocked: { label: "Blocked", icon: Circle, cls: "text-rose-600" },
  done: { label: "Done", icon: CheckCircle2, cls: "text-emerald-600" },
};

function statusBadge(status: SnapshotScore["status"]) {
  switch (status) {
    case "green":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    case "amber":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-300";
    default:
      return "bg-rose-500/15 text-rose-700 dark:text-rose-300";
  }
}

export default function DODDTrainingPortalPage() {
  const { user, loading: authLoading } = useAuth();
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [activeAgencyId, setActiveAgencyId] = useState<string | null>(null);
  const [actions, setActions] = useState<ActionItem[]>([]);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [snapshots, setSnapshots] = useState<SnapshotScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Load membership-resolved agencies
  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("dodd_training_agencies")
          .select("id,name,county,status")
          .order("created_at", { ascending: false });
        if (error) throw error;
        setAgencies((data ?? []) as Agency[]);
        if (data && data.length && !activeAgencyId) {
          setActiveAgencyId(data[0].id);
        }
      } catch (e: any) {
        console.error(e);
        toast.error(e?.message ?? "Failed to load agencies");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Load agency-scoped data + user snapshots
  useEffect(() => {
    if (!activeAgencyId || !user) return;
    (async () => {
      try {
        const [a, d, n, s] = await Promise.all([
          supabase
            .from("dodd_training_action_items")
            .select("*")
            .eq("agency_id", activeAgencyId)
            .order("due_date", { ascending: true, nullsFirst: false }),
          supabase
            .from("dodd_training_documents")
            .select("*")
            .eq("agency_id", activeAgencyId)
            .order("created_at", { ascending: false }),
          supabase
            .from("dodd_training_notes")
            .select("id,body,created_at,visibility")
            .eq("agency_id", activeAgencyId)
            .order("created_at", { ascending: false }),
          supabase
            .from("compliance_snapshot_scores")
            .select("service_line,domain,score,status,questions_answered,questions_total,last_calculated_at")
            .eq("user_id", user.id)
            .order("last_calculated_at", { ascending: false }),
        ]);
        if (a.error) throw a.error;
        if (d.error) throw d.error;
        if (n.error) throw n.error;
        if (s.error) throw s.error;
        setActions((a.data ?? []) as ActionItem[]);
        setDocs((d.data ?? []) as Doc[]);
        setNotes((n.data ?? []) as Note[]);
        setSnapshots((s.data ?? []) as SnapshotScore[]);
      } catch (e: any) {
        console.error(e);
        toast.error(e?.message ?? "Failed to load portal data");
      }
    })();
  }, [activeAgencyId, user]);

  const activeAgency = useMemo(
    () => agencies.find((a) => a.id === activeAgencyId) ?? null,
    [agencies, activeAgencyId]
  );

  async function updateActionStatus(item: ActionItem, status: ActionItem["status"]) {
    try {
      const { data, error } = await supabase
        .from("dodd_training_action_items")
        .update({
          status,
          completed_at: status === "done" ? new Date().toISOString() : null,
        })
        .eq("id", item.id)
        .select()
        .single();
      if (error) throw error;
      setActions((prev) => prev.map((x) => (x.id === item.id ? (data as ActionItem) : x)));
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to update");
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !activeAgencyId || !user) return;
    setUploading(true);
    try {
      const path = `${activeAgencyId}/${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage
        .from("dodd-training-docs")
        .upload(path, file, { upsert: false });
      if (upErr) throw upErr;
      const { data, error } = await supabase
        .from("dodd_training_documents")
        .insert({
          agency_id: activeAgencyId,
          file_path: path,
          file_name: file.name,
          uploaded_by: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      setDocs((prev) => [data as Doc, ...prev]);
      toast.success("Document uploaded");
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function downloadDoc(doc: Doc) {
    try {
      const { data, error } = await supabase.storage
        .from("dodd-training-docs")
        .createSignedUrl(doc.file_path, 60);
      if (error) throw error;
      window.open(data.signedUrl, "_blank");
    } catch (e: any) {
      toast.error(e?.message ?? "Could not generate download link");
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/auth?redirect=/dodd-training/portal" replace />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <Link
            to="/dodd-compliance-training"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back to DODD Compliance Training
          </Link>
          <h1 className="text-3xl font-bold mt-1 flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-primary" />
            Agency Compliance Portal
          </h1>
          <p className="text-muted-foreground text-sm">
            Your training milestones, action items, documents, and compliance snapshot results.
          </p>
        </div>
        {agencies.length > 1 && (
          <Select value={activeAgencyId ?? ""} onValueChange={setActiveAgencyId}>
            <SelectTrigger className="w-64">
              <Building2 className="h-4 w-4 mr-1" />
              <SelectValue placeholder="Select agency" />
            </SelectTrigger>
            <SelectContent>
              {agencies.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
            Loading portal...
          </CardContent>
        </Card>
      ) : agencies.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center space-y-3">
            <Building2 className="h-10 w-10 mx-auto text-muted-foreground" />
            <h2 className="text-xl font-semibold">No agency assigned yet</h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Once Focused Driven Compliance has reviewed your inquiry and provisioned your
              account, your agency will appear here. Email{" "}
              <a className="text-primary underline" href="mailto:info@focuseddriven.com">
                info@focuseddriven.com
              </a>{" "}
              if you believe this is an error.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link to="/dodd-compliance-training">Back to overview</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="rounded-lg border-2 border-amber-500/40 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
            <p className="font-medium mb-1">Training responsibility notice</p>
            <p>
              Focused Driven Compliance, LLC provides agency-paid training, consulting, and
              readiness support. We are not DODD, a county board, legal counsel, or a Medicaid
              billing authority. <strong>Provider agencies remain responsible</strong> for
              confirming whether any training delivered through this portal meets applicable
              Ohio DODD, county board, Medicaid, payer, and internal policy requirements.
            </p>
          </div>
          {activeAgency && (
            <Card>
              <CardContent className="p-4 flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-[200px]">
                  <div className="text-xs text-muted-foreground">Agency</div>
                  <div className="font-semibold">{activeAgency.name}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">County</div>
                  <div>{activeAgency.county ?? "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Status</div>
                  <Badge variant="outline" className="capitalize">
                    {activeAgency.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Compliance Snapshot Results */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Your Compliance Snapshot Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              {snapshots.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  No snapshot results yet.{" "}
                  <Link to="/snapshot" className="text-primary underline">
                    Take the Compliance Snapshot
                  </Link>{" "}
                  to see your readiness score by service line and domain.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {snapshots.map((s, i) => (
                    <div key={i} className="rounded-md border p-3">
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-muted-foreground uppercase">
                          {s.service_line}
                        </div>
                        <Badge variant="outline" className={statusBadge(s.status)}>
                          {s.status}
                        </Badge>
                      </div>
                      <div className="font-medium mt-1">{s.domain}</div>
                      <div className="text-2xl font-bold mt-1">
                        {Math.round(s.score * 100)}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {s.questions_answered}/{s.questions_total} questions ·{" "}
                        {format(new Date(s.last_calculated_at), "MMM d")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Items */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Action items</CardTitle>
            </CardHeader>
            <CardContent>
              {actions.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  No action items assigned. Your consultant will publish next steps after your
                  kickoff.
                </div>
              ) : (
                <ul className="space-y-2">
                  {actions.map((a) => {
                    const meta = ACTION_STATUS_META[a.status];
                    const Icon = meta.icon;
                    return (
                      <li
                        key={a.id}
                        className="flex items-start gap-3 p-3 border rounded-md hover:bg-muted/30"
                      >
                        <Icon className={`h-5 w-5 mt-0.5 ${meta.cls}`} />
                        <div className="flex-1">
                          <div className={`font-medium ${a.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                            {a.title}
                          </div>
                          {a.description && (
                            <div className="text-sm text-muted-foreground mt-0.5">
                              {a.description}
                            </div>
                          )}
                          {a.due_date && (
                            <div className="text-xs text-muted-foreground mt-1">
                              Due {format(new Date(a.due_date), "MMM d, yyyy")}
                            </div>
                          )}
                        </div>
                        <Select
                          value={a.status}
                          onValueChange={(v) =>
                            updateActionStatus(a, v as ActionItem["status"])
                          }
                        >
                          <SelectTrigger className="w-36 h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="open">Open</SelectItem>
                            <SelectItem value="in_progress">In progress</SelectItem>
                            <SelectItem value="blocked">Blocked</SelectItem>
                            <SelectItem value="done">Done</SelectItem>
                          </SelectContent>
                        </Select>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Documents</CardTitle>
              <label className="inline-flex">
                <input
                  type="file"
                  className="hidden"
                  onChange={handleUpload}
                  disabled={uploading}
                />
                <Button asChild size="sm" variant="outline" disabled={uploading}>
                  <span className="cursor-pointer">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 mr-1" />
                    )}
                    Upload
                  </span>
                </Button>
              </label>
            </CardHeader>
            <CardContent>
              {docs.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  No documents yet. Upload policies, training records, or evidence files for
                  your consultant to review.
                </div>
              ) : (
                <ul className="divide-y">
                  {docs.map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center justify-between py-2 gap-3"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div className="min-w-0">
                          <div className="truncate font-medium">{d.file_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(d.created_at), "MMM d, yyyy p")}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadDoc(d)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <StickyNote className="h-4 w-4" />
                Notes from your consultant
              </CardTitle>
            </CardHeader>
            <CardContent>
              {notes.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  No coaching notes posted yet.
                </div>
              ) : (
                <ul className="space-y-3">
                  {notes.map((n) => (
                    <li key={n.id} className="border rounded-md p-3">
                      <div className="text-xs text-muted-foreground mb-1">
                        {format(new Date(n.created_at), "PPP")}
                      </div>
                      <div className="whitespace-pre-wrap text-sm">{n.body}</div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
