import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useGoldenLibrary, GoldenLibraryItem } from "@/hooks/useGoldenLibrary";
import { BookOpen, Plus, CheckCircle2, Archive, FileText, Shield, Building2, BookMarked, Loader2, Search, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const tierConfig: Record<number, { label: string; icon: typeof FileText; color: string; desc: string }> = {
  1: { label: "Tier 1 — Gold Standards", icon: BookMarked, color: "text-yellow-600 bg-yellow-500/10", desc: "Approved SOPs, checklists, policy templates" },
  2: { label: "Tier 2 — Compass Workflows", icon: Shield, color: "text-blue-600 bg-blue-500/10", desc: "Internal definitions of 'complete'" },
  3: { label: "Tier 3 — Agency Context", icon: Building2, color: "text-purple-600 bg-purple-500/10", desc: "Your policies, service lines, prior citations" },
  4: { label: "Tier 4 — Rule References", icon: BookOpen, color: "text-green-600 bg-green-500/10", desc: "OAC versioned library, stored internally" },
};

const statusColors: Record<string, string> = {
  draft: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
  approved: "bg-green-500/10 text-green-600 border-green-200",
  retired: "bg-muted text-muted-foreground",
};

const categoryOptions = ["template", "sop", "checklist", "policy", "coaching_script", "evidence_standard", "rule_reference"];

export function DigitalLaborGoldenLibrary() {
  const { items, loading, createItem, approveItem, retireItem, fetchItems } = useGoldenLibrary();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [ingestOpen, setIngestOpen] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filterTier, setFilterTier] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [ingestForm, setIngestForm] = useState({ tier: "3", category: "policy", rule_references: "", tags: "" });
  const [form, setForm] = useState({
    title: "",
    description: "",
    tier: 1,
    category: "template",
    content: "",
    rule_references: "",
    tags: "",
    effective_date: "",
  });

  const handleIngest = async (file: File) => {
    setIngesting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("tier", ingestForm.tier);
      formData.append("category", ingestForm.category);
      formData.append("rule_references", ingestForm.rule_references);
      formData.append("tags", ingestForm.tags);

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { toast.error("Not authenticated"); return; }

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ingest-document`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: formData,
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Ingestion failed");

      toast.success(`"${result.item?.title || file.name}" ingested into Golden Library`);
      setIngestOpen(false);
      setIngestForm({ tier: "3", category: "policy", rule_references: "", tags: "" });
      await fetchItems();
    } catch (err: any) {
      toast.error(err.message || "Document ingestion failed");
    } finally {
      setIngesting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCreate = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    try {
      await createItem({
        title: form.title.trim(),
        description: form.description.trim() || null,
        tier: form.tier,
        category: form.category,
        content: form.content.trim() || null,
        rule_references: form.rule_references ? form.rule_references.split(",").map(r => r.trim()) : [],
        tags: form.tags ? form.tags.split(",").map(t => t.trim()) : [],
        effective_date: form.effective_date || null,
      } as any);
      toast.success("Template added to Golden Library");
      setDialogOpen(false);
      setForm({ title: "", description: "", tier: 1, category: "template", content: "", rule_references: "", tags: "", effective_date: "" });
    } catch (err: any) {
      toast.error(err.message || "Failed to create");
    }
  };

  const filtered = items.filter(item => {
    if (filterTier !== "all" && item.tier !== Number(filterTier)) return false;
    if (filterStatus !== "all" && item.status !== filterStatus) return false;
    if (search && !item.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Group by tier
  const grouped = [1, 2, 3, 4].map(tier => ({
    tier,
    ...tierConfig[tier],
    items: filtered.filter(i => i.tier === tier),
  })).filter(g => filterTier === "all" ? true : g.tier === Number(filterTier));

  if (loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap items-center">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} className="pl-8 w-[180px]" />
          </div>
          <Select value={filterTier} onValueChange={setFilterTier}>
            <SelectTrigger className="w-[130px]"><SelectValue placeholder="Tier" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tiers</SelectItem>
              <SelectItem value="1">Tier 1</SelectItem>
              <SelectItem value="2">Tier 2</SelectItem>
              <SelectItem value="3">Tier 3</SelectItem>
              <SelectItem value="4">Tier 4</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="retired">Retired</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="outline" className="h-9 px-3 flex items-center">{filtered.length} items</Badge>
        </div>
        <div className="flex gap-2">
          <Dialog open={ingestOpen} onOpenChange={setIngestOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-1.5"><Upload className="h-4 w-4" /> Ingest Document</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Ingest Document into Library</DialogTitle></DialogHeader>
              <p className="text-sm text-muted-foreground">Upload a document (.txt, .md, .csv, .pdf, .json, .xml) — AI will extract content, summarize, and create a Golden Library item automatically.</p>
              <div className="space-y-3 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Tier</Label>
                    <Select value={ingestForm.tier} onValueChange={v => setIngestForm(f => ({ ...f, tier: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Tier 1 — Gold Standards</SelectItem>
                        <SelectItem value="2">Tier 2 — Workflows</SelectItem>
                        <SelectItem value="3">Tier 3 — Agency Context</SelectItem>
                        <SelectItem value="4">Tier 4 — Rule Refs</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select value={ingestForm.category} onValueChange={v => setIngestForm(f => ({ ...f, category: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map(c => <SelectItem key={c} value={c}>{c.replace("_", " ")}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div><Label>Tags (comma-separated)</Label><Input value={ingestForm.tags} onChange={e => setIngestForm(f => ({ ...f, tags: e.target.value }))} placeholder="training, dsp" /></div>
                <div><Label>Rule References (optional)</Label><Input value={ingestForm.rule_references} onChange={e => setIngestForm(f => ({ ...f, rule_references: e.target.value }))} placeholder="OAC 5123:2-2-01" /></div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,.csv,.pdf,.doc,.docx,.json,.xml"
                    className="hidden"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) handleIngest(file);
                    }}
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={ingesting}
                    className="w-full gap-2"
                  >
                    {ingesting ? <><Loader2 className="h-4 w-4 animate-spin" /> Ingesting…</> : <><Upload className="h-4 w-4" /> Select & Upload File</>}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-1.5"><Plus className="h-4 w-4" /> Add Template</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Add Golden Library Item</DialogTitle></DialogHeader>
              <div className="space-y-3 mt-2">
                <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
                <div><Label>Description</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Tier</Label>
                    <Select value={String(form.tier)} onValueChange={v => setForm(f => ({ ...f, tier: Number(v) }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Tier 1 — Gold Standards</SelectItem>
                        <SelectItem value="2">Tier 2 — Compass Workflows</SelectItem>
                        <SelectItem value="3">Tier 3 — Agency Context</SelectItem>
                        <SelectItem value="4">Tier 4 — Rule References</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map(c => <SelectItem key={c} value={c}>{c.replace("_", " ")}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div><Label>Content / Template Text</Label><Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} className="min-h-[100px]" /></div>
                <div><Label>Rule References (comma-separated)</Label><Input value={form.rule_references} onChange={e => setForm(f => ({ ...f, rule_references: e.target.value }))} placeholder="OAC 5123:2-2-01, OAC 5123:2-9-18" /></div>
                <div><Label>Tags (comma-separated)</Label><Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="training, dsp, annual" /></div>
                <div><Label>Effective Date</Label><Input type="date" value={form.effective_date} onChange={e => setForm(f => ({ ...f, effective_date: e.target.value }))} /></div>
                <Button onClick={handleCreate} className="w-full">Add to Library</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium">Golden Library is empty</p>
            <p className="text-sm text-muted-foreground mt-1">Add templates, SOPs, and rule references to power AI citations.</p>
          </CardContent>
        </Card>
      )}

      {/* Grouped by tier */}
      {grouped.map(group => {
        if (group.items.length === 0 && filterTier !== "all") return null;
        if (group.items.length === 0) return null;
        const Icon = group.icon;
        return (
          <Card key={group.tier}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <div className={cn("p-1.5 rounded-lg", group.color.split(" ")[1])}><Icon className={cn("h-4 w-4", group.color.split(" ")[0])} /></div>
                {group.label} ({group.items.length})
                <span className="text-xs text-muted-foreground font-normal ml-2">{group.desc}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {group.items.map((item: GoldenLibraryItem) => (
                  <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium">{item.title}</p>
                        <Badge variant="outline" className={cn("text-xs", statusColors[item.status])}>{item.status}</Badge>
                        <Badge variant="outline" className="text-xs">{item.category.replace("_", " ")}</Badge>
                        <span className="text-xs text-muted-foreground">v{item.version}</span>
                      </div>
                      {item.description && <p className="text-xs text-muted-foreground mt-1">{item.description}</p>}
                      {item.rule_references?.length > 0 && (
                        <div className="flex gap-1 mt-1.5 flex-wrap">
                          {item.rule_references.map((ref, i) => (
                            <Badge key={i} variant="secondary" className="text-[10px]">{ref}</Badge>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground mt-1.5">
                        {item.effective_date ? `Effective: ${format(new Date(item.effective_date), "MMM d, yyyy")}` : ""}
                        {item.approved_at ? ` · Approved: ${format(new Date(item.approved_at), "MMM d, yyyy")}` : ""}
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {item.status === "draft" && (
                        <Button size="sm" variant="outline" className="text-xs gap-1 h-7" onClick={() => { approveItem(item.id); toast.success("Approved"); }}>
                          <CheckCircle2 className="h-3 w-3" /> Approve
                        </Button>
                      )}
                      {item.status === "approved" && (
                        <Button size="sm" variant="ghost" className="text-xs gap-1 h-7" onClick={() => { retireItem(item.id); toast.success("Retired"); }}>
                          <Archive className="h-3 w-3" /> Retire
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
