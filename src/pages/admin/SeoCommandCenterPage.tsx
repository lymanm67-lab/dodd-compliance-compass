import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Search,
  TrendingUp,
  Sparkles,
  Plus,
  RefreshCw,
  Trash2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Minus,
  Loader2,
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
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

type Keyword = {
  id: string;
  keyword: string;
  database: string;
  intent: string | null;
  volume: number | null;
  difficulty: number | null;
  cpc: number | null;
  target_url: string | null;
  status: string;
  notes: string | null;
  last_enriched_at: string | null;
  updated_at: string;
};
type Ranking = {
  id: string;
  keyword_id: string;
  checked_at: string;
  position: number | null;
  url: string | null;
  source: string;
};
type Prompt = {
  id: string;
  prompt: string;
  category: string | null;
  is_active: boolean;
};
type Result = {
  id: string;
  prompt_id: string;
  engine: string;
  model: string | null;
  ran_at: string;
  mentioned: boolean;
  mention_position: number | null;
  sentiment: string | null;
  competitors_mentioned: string[] | null;
  answer_excerpt: string | null;
};

const STATUS_COLORS: Record<string, string> = {
  targeting: "bg-blue-100 text-blue-800",
  ranking: "bg-amber-100 text-amber-800",
  won: "bg-emerald-100 text-emerald-800",
  paused: "bg-slate-100 text-slate-700",
  dropped: "bg-rose-100 text-rose-800",
};

export default function SeoCommandCenterPage() {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [probing, setProbing] = useState(false);

  // Keyword dialog
  const [kwOpen, setKwOpen] = useState(false);
  const [kwForm, setKwForm] = useState({
    keyword: "",
    database: "us",
    intent: "informational",
    target_url: "",
    volume: "",
    difficulty: "",
    cpc: "",
    notes: "",
    status: "targeting",
  });
  // Rank dialog
  const [rankOpen, setRankOpen] = useState<Keyword | null>(null);
  const [rankForm, setRankForm] = useState({ position: "", url: "" });
  // Prompt dialog
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptForm, setPromptForm] = useState({ prompt: "", category: "comparison" });

  const load = useCallback(async () => {
    setLoading(true);
    const [k, r, p, res] = await Promise.all([
      supabase.from("seo_keywords").select("*").order("created_at", { ascending: false }),
      supabase.from("seo_keyword_rankings").select("*").order("checked_at", { ascending: false }).limit(500),
      supabase.from("ai_visibility_prompts").select("*").order("created_at", { ascending: false }),
      supabase.from("ai_visibility_results").select("*").order("ran_at", { ascending: false }).limit(300),
    ]);
    if (k.error) toast.error(k.error.message);
    setKeywords((k.data as Keyword[]) ?? []);
    setRankings((r.data as Ranking[]) ?? []);
    setPrompts((p.data as Prompt[]) ?? []);
    setResults((res.data as Result[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // -------- Keyword CRUD --------
  const saveKeyword = async () => {
    if (!kwForm.keyword.trim()) {
      toast.error("Keyword required");
      return;
    }
    const { error } = await supabase.from("seo_keywords").insert({
      keyword: kwForm.keyword.trim(),
      database: kwForm.database,
      intent: kwForm.intent || null,
      target_url: kwForm.target_url || null,
      volume: kwForm.volume ? Number(kwForm.volume) : null,
      difficulty: kwForm.difficulty ? Number(kwForm.difficulty) : null,
      cpc: kwForm.cpc ? Number(kwForm.cpc) : null,
      notes: kwForm.notes || null,
      status: kwForm.status,
      last_enriched_at: kwForm.volume ? new Date().toISOString() : null,
    });
    if (error) return toast.error(error.message);
    toast.success("Keyword added");
    setKwOpen(false);
    setKwForm({
      keyword: "",
      database: "us",
      intent: "informational",
      target_url: "",
      volume: "",
      difficulty: "",
      cpc: "",
      notes: "",
      status: "targeting",
    });
    load();
  };
  const updateKeywordStatus = async (id: string, status: string) => {
    await supabase.from("seo_keywords").update({ status }).eq("id", id);
    load();
  };
  const deleteKeyword = async (id: string) => {
    if (!confirm("Delete this keyword and all its rankings?")) return;
    await supabase.from("seo_keywords").delete().eq("id", id);
    load();
  };

  // -------- Rank logging --------
  const logRank = async () => {
    if (!rankOpen) return;
    const pos = rankForm.position ? Number(rankForm.position) : null;
    const { error } = await supabase.from("seo_keyword_rankings").insert({
      keyword_id: rankOpen.id,
      position: pos,
      url: rankForm.url || null,
      source: "manual",
    });
    if (error) return toast.error(error.message);
    // auto-update keyword status
    if (pos && pos <= 10) {
      await supabase.from("seo_keywords").update({ status: pos <= 3 ? "won" : "ranking" }).eq("id", rankOpen.id);
    }
    toast.success("Rank logged");
    setRankOpen(null);
    setRankForm({ position: "", url: "" });
    load();
  };

  // -------- Prompts --------
  const savePrompt = async () => {
    if (!promptForm.prompt.trim()) return toast.error("Prompt required");
    const { error } = await supabase.from("ai_visibility_prompts").insert({
      prompt: promptForm.prompt.trim(),
      category: promptForm.category,
    });
    if (error) return toast.error(error.message);
    setPromptOpen(false);
    setPromptForm({ prompt: "", category: "comparison" });
    load();
  };
  const togglePrompt = async (p: Prompt) => {
    await supabase.from("ai_visibility_prompts").update({ is_active: !p.is_active }).eq("id", p.id);
    load();
  };
  const deletePrompt = async (id: string) => {
    if (!confirm("Delete this prompt and its history?")) return;
    await supabase.from("ai_visibility_prompts").delete().eq("id", id);
    load();
  };

  const runProbe = async (promptId?: string) => {
    setProbing(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-visibility-probe", {
        body: promptId ? { promptId } : {},
      });
      if (error) throw error;
      toast.success(`Probed ${data.probed} prompt(s) — ${data.inserted} results recorded`);
      load();
    } catch (e: unknown) {
      toast.error(`Probe failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setProbing(false);
    }
  };

  // -------- Stats --------
  const latestByKw = new Map<string, Ranking>();
  for (const r of rankings) {
    if (!latestByKw.has(r.keyword_id)) latestByKw.set(r.keyword_id, r);
  }
  const topTen = Array.from(latestByKw.values()).filter((r) => r.position && r.position <= 10).length;
  const mentions = results.filter((r) => r.mentioned).length;
  const totalResults = results.length;
  const visScore = totalResults ? Math.round((mentions / totalResults) * 100) : 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <PageHeader
        icon={Search}
        title="SEO & AI Visibility"
        description="Track Google rankings and how AI engines describe FocusOS."
        phase="sustain"
      />

      {/* KPI strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6"
      >
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">Tracked keywords</div>
          <div className="text-3xl font-bold mt-1">{keywords.length}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">In Google top 10</div>
          <div className="text-3xl font-bold mt-1 text-emerald-600">{topTen}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">AI visibility score</div>
          <div className="text-3xl font-bold mt-1 text-violet-600">{visScore}%</div>
          <div className="text-xs text-muted-foreground mt-0.5">{mentions} / {totalResults} mentions</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">Active AI prompts</div>
          <div className="text-3xl font-bold mt-1">{prompts.filter((p) => p.is_active).length}</div>
        </CardContent></Card>
      </motion.div>

      <Tabs defaultValue="keywords" className="mt-8">
        <TabsList>
          <TabsTrigger value="keywords"><Search className="h-4 w-4 mr-2" />Keywords</TabsTrigger>
          <TabsTrigger value="rankings"><TrendingUp className="h-4 w-4 mr-2" />Rankings</TabsTrigger>
          <TabsTrigger value="ai"><Sparkles className="h-4 w-4 mr-2" />AI Visibility</TabsTrigger>
        </TabsList>

        {/* ---- KEYWORDS ---- */}
        <TabsContent value="keywords" className="mt-4">
          <div className="flex justify-between items-center mb-3">
            <p className="text-sm text-muted-foreground">
              Seed your target list. Enrich volume/difficulty using Semrush tools in the Lovable IDE, then paste numbers here.
            </p>
            <Button onClick={() => setKwOpen(true)}><Plus className="h-4 w-4 mr-2" />Add keyword</Button>
          </div>
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Keyword</TableHead>
                    <TableHead>Intent</TableHead>
                    <TableHead className="text-right">Volume</TableHead>
                    <TableHead className="text-right">KDI</TableHead>
                    <TableHead>Latest rank</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading && (
                    <TableRow><TableCell colSpan={7} className="text-center py-8">
                      <Loader2 className="h-5 w-5 animate-spin inline" />
                    </TableCell></TableRow>
                  )}
                  {!loading && keywords.length === 0 && (
                    <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No keywords yet. Add your first target.
                    </TableCell></TableRow>
                  )}
                  {keywords.map((k) => {
                    const latest = latestByKw.get(k.id);
                    return (
                      <TableRow key={k.id}>
                        <TableCell className="font-medium">
                          {k.keyword}
                          {k.target_url && (
                            <a href={k.target_url} target="_blank" rel="noreferrer" className="ml-2 inline-flex">
                              <ExternalLink className="h-3 w-3 text-muted-foreground" />
                            </a>
                          )}
                        </TableCell>
                        <TableCell className="capitalize text-sm text-muted-foreground">{k.intent ?? "—"}</TableCell>
                        <TableCell className="text-right">{k.volume?.toLocaleString() ?? "—"}</TableCell>
                        <TableCell className="text-right">{k.difficulty ?? "—"}</TableCell>
                        <TableCell>
                          {latest?.position
                            ? <span className={latest.position <= 10 ? "font-semibold text-emerald-600" : ""}>#{latest.position}</span>
                            : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell>
                          <Select value={k.status} onValueChange={(v) => updateKeywordStatus(k.id, v)}>
                            <SelectTrigger className="h-7 w-32">
                              <Badge variant="secondary" className={STATUS_COLORS[k.status]}>{k.status}</Badge>
                            </SelectTrigger>
                            <SelectContent>
                              {["targeting", "ranking", "won", "paused", "dropped"].map((s) => (
                                <SelectItem key={s} value={s}>{s}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right space-x-1">
                          <Button size="sm" variant="outline" onClick={() => setRankOpen(k)}>Log rank</Button>
                          <Button size="sm" variant="ghost" onClick={() => deleteKeyword(k.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- RANKINGS ---- */}
        <TabsContent value="rankings" className="mt-4">
          <p className="text-sm text-muted-foreground mb-3">
            Recent position checks across all keywords (most recent first).
          </p>
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Keyword</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>URL</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Checked</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rankings.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No rankings logged yet.
                    </TableCell></TableRow>
                  )}
                  {rankings.slice(0, 100).map((r) => {
                    const kw = keywords.find((k) => k.id === r.keyword_id);
                    return (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{kw?.keyword ?? "—"}</TableCell>
                        <TableCell>
                          {r.position
                            ? <span className={r.position <= 10 ? "font-semibold text-emerald-600" : ""}>#{r.position}</span>
                            : <Badge variant="secondary">Not ranked</Badge>}
                        </TableCell>
                        <TableCell className="max-w-xs truncate text-xs text-muted-foreground">{r.url ?? "—"}</TableCell>
                        <TableCell className="text-xs capitalize">{r.source}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(r.checked_at), { addSuffix: true })}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- AI VISIBILITY ---- */}
        <TabsContent value="ai" className="mt-4">
          <div className="flex flex-wrap gap-2 justify-between items-center mb-3">
            <p className="text-sm text-muted-foreground">
              Ask 4 AI engines (Gemini, GPT, Perplexity-style, Claude-style) the same buyer questions and watch whether FocusOS gets mentioned.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => setPromptOpen(true)} variant="outline"><Plus className="h-4 w-4 mr-2" />Add prompt</Button>
              <Button onClick={() => runProbe()} disabled={probing || prompts.filter(p=>p.is_active).length === 0}>
                {probing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                Run probe (all active)
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {prompts.map((p) => {
              const myResults = results.filter((r) => r.prompt_id === p.id).slice(0, 4);
              return (
                <Card key={p.id} className={!p.is_active ? "opacity-60" : ""}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base leading-snug">{p.prompt}</CardTitle>
                        <div className="text-xs text-muted-foreground mt-1">{p.category}</div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="sm" variant="ghost" onClick={() => runProbe(p.id)} disabled={probing}>
                          <RefreshCw className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => togglePrompt(p)}>
                          {p.is_active ? <CheckCircle2 className="h-3 w-3 text-emerald-600" /> : <Minus className="h-3 w-3" />}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => deletePrompt(p.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {myResults.length === 0 && (
                      <p className="text-xs text-muted-foreground">No probes yet — click ↻ to run.</p>
                    )}
                    <div className="space-y-2">
                      {myResults.map((r) => (
                        <div key={r.id} className="border rounded p-2 text-xs bg-muted/30">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold capitalize">{r.engine.replace(/_/g, " ")}</span>
                            <div className="flex items-center gap-2">
                              {r.mentioned ? (
                                <Badge className="bg-emerald-100 text-emerald-800 border-0">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Mentioned {r.mention_position ? `#${r.mention_position}` : ""}
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="bg-rose-100 text-rose-800">
                                  <XCircle className="h-3 w-3 mr-1" />Not mentioned
                                </Badge>
                              )}
                              {r.sentiment && r.mentioned && (
                                <Badge variant="outline" className="capitalize">{r.sentiment}</Badge>
                              )}
                            </div>
                          </div>
                          {r.competitors_mentioned && r.competitors_mentioned.length > 0 && (
                            <div className="mt-1 text-muted-foreground">
                              Competitors named: {r.competitors_mentioned.join(", ")}
                            </div>
                          )}
                          <div className="mt-1 text-muted-foreground italic line-clamp-3">{r.answer_excerpt}</div>
                          <div className="mt-1 text-muted-foreground text-[10px]">
                            {formatDistanceToNow(new Date(r.ran_at), { addSuffix: true })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          {prompts.length === 0 && (
            <Card><CardContent className="p-8 text-center text-muted-foreground">
              No prompts yet. Add buyer-intent questions like “best DODD compliance software” or “how do Ohio HCBS providers track OAC 5123 compliance”.
            </CardContent></Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Add keyword dialog */}
      <Dialog open={kwOpen} onOpenChange={setKwOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add target keyword</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Keyword</Label>
              <Input value={kwForm.keyword} onChange={(e) => setKwForm({ ...kwForm, keyword: e.target.value })}
                placeholder="e.g. dodd provider compliance software" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Intent</Label>
                <Select value={kwForm.intent} onValueChange={(v) => setKwForm({ ...kwForm, intent: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="informational">Informational</SelectItem>
                    <SelectItem value="navigational">Navigational</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="transactional">Transactional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Database</Label>
                <Input value={kwForm.database} onChange={(e) => setKwForm({ ...kwForm, database: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Volume</Label><Input type="number" value={kwForm.volume} onChange={(e) => setKwForm({ ...kwForm, volume: e.target.value })} /></div>
              <div><Label>Difficulty</Label><Input type="number" value={kwForm.difficulty} onChange={(e) => setKwForm({ ...kwForm, difficulty: e.target.value })} /></div>
              <div><Label>CPC</Label><Input type="number" step="0.01" value={kwForm.cpc} onChange={(e) => setKwForm({ ...kwForm, cpc: e.target.value })} /></div>
            </div>
            <div>
              <Label>Target URL</Label>
              <Input value={kwForm.target_url} onChange={(e) => setKwForm({ ...kwForm, target_url: e.target.value })}
                placeholder="https://focusosapp.com/..." />
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea rows={2} value={kwForm.notes} onChange={(e) => setKwForm({ ...kwForm, notes: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setKwOpen(false)}>Cancel</Button>
            <Button onClick={saveKeyword}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Log rank dialog */}
      <Dialog open={!!rankOpen} onOpenChange={(o) => !o && setRankOpen(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Log rank for “{rankOpen?.keyword}”</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Google position (leave blank if not in top 100)</Label>
              <Input type="number" min={1} max={100} value={rankForm.position}
                onChange={(e) => setRankForm({ ...rankForm, position: e.target.value })} />
            </div>
            <div>
              <Label>Ranking URL</Label>
              <Input value={rankForm.url} onChange={(e) => setRankForm({ ...rankForm, url: e.target.value })} placeholder="https://..." />
            </div>
            <p className="text-xs text-muted-foreground">
              Tip: run a Semrush SERP check in the Lovable IDE first, then paste the position here.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRankOpen(null)}>Cancel</Button>
            <Button onClick={logRank}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add prompt dialog */}
      <Dialog open={promptOpen} onOpenChange={setPromptOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add AI visibility prompt</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Question (as a real buyer would ask)</Label>
              <Textarea rows={3} value={promptForm.prompt}
                onChange={(e) => setPromptForm({ ...promptForm, prompt: e.target.value })}
                placeholder="e.g. What's the best software for Ohio DODD waiver providers to manage compliance?" />
            </div>
            <div>
              <Label>Category</Label>
              <Select value={promptForm.category} onValueChange={(v) => setPromptForm({ ...promptForm, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="comparison">Comparison</SelectItem>
                  <SelectItem value="recommendation">Recommendation</SelectItem>
                  <SelectItem value="how_to">How-to</SelectItem>
                  <SelectItem value="problem">Problem-driven</SelectItem>
                  <SelectItem value="branded">Branded</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPromptOpen(false)}>Cancel</Button>
            <Button onClick={savePrompt}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
