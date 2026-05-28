import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Sparkles, Mail, ExternalLink, Loader2, MapPin, Star, RefreshCw, Wand2, CheckCircle2, Circle, ChevronRight, Users, Target, ClipboardCheck, Rocket, PlayCircle, Lightbulb, Heart, Stethoscope, Briefcase, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RoleGate } from "@/components/RoleGate";
import { HiringCoachDrawer } from "@/components/HiringCoachDrawer";
import {
  DODD_HIRING_ROLES,
  ROLE_CATEGORIES,
  LIFECYCLE_STAGES,
  STANDARD_COMPLIANCE_PACKET,
  getRoleByKey,
  type LifecycleStageKey,
} from "@/constants/doddHiringRoles";
import { DemoDataBadge } from "@/components/DemoDataBadge";

type ApplicantLead = {
  id: string;
  source_url: string;
  source_site: string;
  candidate_name: string | null;
  headline: string | null;
  location: string | null;
  zip_code: string | null;
  years_experience: number | null;
  certifications: string[] | null;
  fit_score: number | null;
  fit_reasoning: string | null;
  outreach_status: string;
  lifecycle_stage: string;
  role_key: string | null;
  stage_notes: string | null;
  checklist: Record<string, boolean> | null;
  created_at: string;
};

const CATEGORY_META: Record<string, { gradient: string; icon: any; ring: string; chip: string }> = {
  "Direct Care":  { gradient: "from-rose-500 to-pink-500",     icon: Heart,         ring: "ring-rose-200",   chip: "bg-rose-50 text-rose-700 border-rose-200" },
  "Clinical":     { gradient: "from-sky-500 to-cyan-500",      icon: Stethoscope,   ring: "ring-sky-200",    chip: "bg-sky-50 text-sky-700 border-sky-200" },
  "Admin":        { gradient: "from-violet-500 to-purple-500", icon: Briefcase,     ring: "ring-violet-200", chip: "bg-violet-50 text-violet-700 border-violet-200" },
  "Specialized":  { gradient: "from-amber-500 to-orange-500",  icon: GraduationCap, ring: "ring-amber-200",  chip: "bg-amber-50 text-amber-700 border-amber-200" },
};

const HOW_IT_WORKS = [
  { icon: Target,         color: "from-violet-500 to-purple-600", title: "1. Pick a Role",      desc: "Choose from 25+ DODD-aligned roles. Each one searches 3-5 keyword variants automatically." },
  { icon: Search,         color: "from-sky-500 to-cyan-600",      title: "2. Source Leads",     desc: "Pulls fresh candidates from Indeed, ZipRecruiter & SimplyHired by ZIP code in seconds." },
  { icon: Sparkles,       color: "from-rose-500 to-pink-600",     title: "3. AI Fit Scoring",   desc: "Each lead gets a 0-100 fit score plus reasoning so you focus on the strongest matches." },
  { icon: ClipboardCheck, color: "from-emerald-500 to-teal-600",  title: "4. Hire & Onboard",   desc: "Move through 9 lifecycle stages with auto-attached BCI/FBI compliance packets." },
];

const DEMO_LEADS: ApplicantLead[] = [
  {
    id: "demo-1",
    source_url: "https://example.com/demo-1",
    source_site: "Indeed (demo)",
    candidate_name: "Maria S.",
    headline: "Experienced DSP — 4 yrs supporting adults with IDD, CPR certified",
    location: "Cleveland, OH",
    zip_code: "44101",
    years_experience: 4,
    certifications: ["CPR/First Aid", "DODD 8-Hour Initial"],
    fit_score: 92,
    fit_reasoning: "Strong DD experience, current certs, lives within 5 miles of service area.",
    outreach_status: "pending",
    lifecycle_stage: "screened",
    role_key: "dsp",
    stage_notes: null,
    checklist: { "BCI/FBI": true, "Abuser Registry": true, "OIG/SAM": false, "I-9": true, "W-4": true, "TB Test": false, "CPR/First Aid": true, "Abuse/Neglect Training": false },
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-2",
    source_url: "https://example.com/demo-2",
    source_site: "ZipRecruiter (demo)",
    candidate_name: "James T.",
    headline: "RN seeking DD waiver delegation role — 8 yrs LTC",
    location: "Akron, OH",
    zip_code: "44301",
    years_experience: 8,
    certifications: ["RN License Ohio", "BLS"],
    fit_score: 78,
    fit_reasoning: "RN license active. Would need nurse delegation training.",
    outreach_status: "pending",
    lifecycle_stage: "interviewing",
    role_key: "rn",
    stage_notes: null,
    checklist: { "BCI/FBI": true, "OIG/SAM": true, "RN License Ohio": true, "CPR/BLS": true, "TB Test": true, "Nurse Delegation Training": false },
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-3",
    source_url: "https://example.com/demo-3",
    source_site: "SimplyHired (demo)",
    candidate_name: "Aisha P.",
    headline: "QIDP — 6 yrs ISP development, fluent in PCP planning",
    location: "Columbus, OH",
    zip_code: "43215",
    years_experience: 6,
    certifications: ["Bachelor's Human Services", "QIDP Verified"],
    fit_score: 88,
    fit_reasoning: "Meets QIDP qualifications, strong ISP & PCP background.",
    outreach_status: "pending",
    lifecycle_stage: "background_check",
    role_key: "qidp",
    stage_notes: null,
    checklist: {},
    created_at: new Date().toISOString(),
  },
];

function ApplicantSourcingInner() {
  const navigate = useNavigate();
  const [zip, setZip] = useState("");
  const [roleKey, setRoleKey] = useState<string>(DODD_HIRING_ROLES[0].key);
  const [limit, setLimit] = useState("10");
  const [loading, setLoading] = useState(false);
  const [leads, setLeads] = useState<ApplicantLead[]>([]);
  const [outreachLead, setOutreachLead] = useState<ApplicantLead | null>(null);
  const [outreachDraft, setOutreachDraft] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [coachLead, setCoachLead] = useState<ApplicantLead | null>(null);
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [checklistLead, setChecklistLead] = useState<ApplicantLead | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [showHowTo, setShowHowTo] = useState(true);

  const selectedRole = getRoleByKey(roleKey);

  const loadLeads = async () => {
    const { data, error } = await supabase
      .from("applicant_leads")
      .select("*")
      .order("fit_score", { ascending: false, nullsFirst: false })
      .limit(100);
    if (error) {
      toast.error("Failed to load leads: " + error.message);
      return;
    }
    setLeads((data as any[]) as ApplicantLead[]);
  };

  useEffect(() => { loadLeads(); }, []);

  const filteredLeads = useMemo(() => {
    const source = demoMode ? DEMO_LEADS : leads;
    if (stageFilter === "all") return source;
    return source.filter((l) => l.lifecycle_stage === stageFilter);
  }, [leads, stageFilter, demoMode]);

  const handleSearch = async () => {
    if (!/^\d{5}$/.test(zip)) {
      toast.error("Enter a valid 5-digit ZIP code");
      return;
    }
    if (!selectedRole) {
      toast.error("Select a role");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-applicant-leads", {
        body: {
          zipCode: zip,
          keyword: selectedRole.label,
          synonyms: selectedRole.synonyms,
          roleKey: selectedRole.key,
          limit: parseInt(limit),
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(`Sourced ${data?.count || 0} new leads across ${selectedRole.synonyms.length + 1} keyword variants`);
      await loadLeads();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Search failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const draftOutreach = async (lead: ApplicantLead) => {
    setOutreachLead(lead);
    setDrafting(true);
    setOutreachDraft("");
    try {
      const role = lead.role_key ? getRoleByKey(lead.role_key) : null;
      const prompt = `Draft a brief, warm, professional outreach message (under 120 words) to a potential ${role?.label || "DSP"} candidate.
Their post: "${lead.headline}"
Location: ${lead.location || "unknown"}
Experience: ${lead.years_experience ?? "unknown"} years
Certifications: ${(lead.certifications || []).join(", ") || "none listed"}

Write as a hiring manager at an Ohio DODD-certified HCBS agency. Mention competitive pay, supportive team, and invite them to a quick chat. Sign as "Hiring Team".`;

      const { data, error } = await supabase.functions.invoke("applicant-sourcing-ai", {
        body: { messages: [{ role: "user", content: prompt }] },
      });
      if (error) throw error;
      const text = data?.message || "";
      setOutreachDraft(text || "AI draft unavailable. Try again.");
    } catch (e) {
      setOutreachDraft("Failed to draft. " + (e instanceof Error ? e.message : ""));
    } finally {
      setDrafting(false);
    }
  };

  const updateStage = async (id: string, stage: LifecycleStageKey) => {
    const { error } = await supabase.from("applicant_leads").update({ lifecycle_stage: stage } as any).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Stage updated"); loadLeads(); }
  };

  const updateChecklistItem = async (lead: ApplicantLead, item: string, value: boolean) => {
    const newChecklist = { ...(lead.checklist || {}), [item]: value };
    const { error } = await supabase.from("applicant_leads").update({ checklist: newChecklist } as any).eq("id", lead.id);
    if (error) toast.error(error.message);
    else {
      setChecklistLead({ ...lead, checklist: newChecklist });
      loadLeads();
    }
  };

  const scoreColor = (score: number | null) => {
    if (!score) return "bg-gray-100 text-gray-700";
    if (score >= 75) return "bg-green-100 text-green-700 border-green-300";
    if (score >= 50) return "bg-amber-100 text-amber-700 border-amber-300";
    return "bg-rose-100 text-rose-700 border-rose-300";
  };

  const stageMeta = (stage: string) => LIFECYCLE_STAGES.find((s) => s.key === stage) || LIFECYCLE_STAGES[0];

  const checklistProgress = (lead: ApplicantLead) => {
    const items = lead.checklist || {};
    const all = Object.keys(items).length || STANDARD_COMPLIANCE_PACKET.length;
    const done = Object.values(items).filter(Boolean).length;
    return { done, all, pct: all > 0 ? Math.round((done / all) * 100) : 0 };
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">
      <DemoDataBadge className="mb-4" />
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl mb-6 bg-gradient-to-br from-violet-600 via-fuchsia-600 to-rose-500 text-white shadow-xl">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 60%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-9 w-9 shrink-0 text-white hover:bg-white/20">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur text-xs font-medium mb-2">
                <Sparkles className="h-3.5 w-3.5" /> AI-Powered Hiring
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight">Applicant Sourcing & Hiring Lifecycle</h1>
              <p className="text-sm sm:text-base text-white/90 mt-1">Source 25+ DODD-aligned roles · Score with AI · Track from sourced → hired with full compliance.</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Button size="sm" onClick={() => setDemoMode((d) => !d)} className={demoMode ? "bg-white text-violet-700 hover:bg-white/90" : "bg-white/20 hover:bg-white/30 text-white border border-white/30"}>
                  <PlayCircle className="h-4 w-4 mr-1" />{demoMode ? "Demo Mode: ON" : "Try Demo Mode"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowHowTo((s) => !s)} className="text-white hover:bg-white/20">
                  <Lightbulb className="h-4 w-4 mr-1" />{showHowTo ? "Hide" : "Show"} How It Works
                </Button>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/15 text-xs">
                  <Users className="h-3.5 w-3.5" /> {(demoMode ? DEMO_LEADS.length : leads.length)} active leads
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      {showHowTo && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {HOW_IT_WORKS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -3 }}
              className="rounded-xl border bg-card p-4 shadow-sm hover:shadow-md transition-all"
            >
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${step.color} text-white shadow-md mb-2`}>
                <step.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-sm">{step.title}</h3>
              <p className="text-xs mt-1 leading-snug text-muted-foreground">{step.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Demo Banner */}
      {demoMode && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-3 flex items-center gap-2 text-sm">
          <PlayCircle className="h-4 w-4 text-amber-600 shrink-0" />
          <span className="text-amber-900"><strong>Demo Mode active.</strong> Showing 3 example candidates (DSP, RN, QIDP). Toggle off to see your live leads.</span>
        </div>
      )}

      {/* Search Card */}
      <Card className="mb-6 border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white"><Search className="h-4 w-4" /></div>
            Source candidates from public job boards
          </CardTitle>
          <CardDescription>Indeed · ZipRecruiter · SimplyHired — searches 3-5 keyword variants per role · auto-attaches 8-item compliance packet</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Category quick-pick chips */}
          <div className="flex flex-wrap gap-2 mb-4">
            {ROLE_CATEGORIES.map((cat) => {
              const meta = CATEGORY_META[cat];
              const Icon = meta.icon;
              const count = DODD_HIRING_ROLES.filter((r) => r.category === cat).length;
              const active = selectedRole?.category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    const first = DODD_HIRING_ROLES.find((r) => r.category === cat);
                    if (first) setRoleKey(first.key);
                  }}
                  className={`group inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${active ? `bg-gradient-to-r ${meta.gradient} text-white border-transparent shadow-md` : `${meta.chip} hover:shadow-sm`}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {cat} <span className="opacity-70">· {count}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <Label htmlFor="zip" className="text-xs">ZIP Code</Label>
              <Input id="zip" placeholder="44101" value={zip} onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))} maxLength={5} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="role" className="text-xs">DODD Role</Label>
              <Select value={roleKey} onValueChange={setRoleKey}>
                <SelectTrigger id="role"><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-96">
                  {ROLE_CATEGORIES.map((cat) => (
                    <SelectGroup key={cat}>
                      <SelectLabel className="text-violet-300 font-semibold uppercase tracking-wide text-[11px]">{cat}</SelectLabel>
                      {DODD_HIRING_ROLES.filter((r) => r.category === cat).map((r) => (
                        <SelectItem key={r.key} value={r.key}>{r.label}</SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
              {selectedRole && (
                <div className="mt-2 rounded-md border border-violet-100 bg-white/60 p-2">
                  <p className="text-[11px] text-slate-700"><strong className="text-violet-700">Will search:</strong> {[selectedRole.label, ...selectedRole.synonyms.slice(0, 3)].join(" · ")}…</p>
                  <p className="text-[11px] text-slate-600 mt-1"><strong>Required certs:</strong> {selectedRole.requiredCerts.slice(0, 4).join(", ")}{selectedRole.requiredCerts.length > 4 ? "…" : ""}</p>
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="limit" className="text-xs">Max Results</Label>
              <Select value={limit} onValueChange={setLimit}>
                <SelectTrigger id="limit"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={handleSearch} disabled={loading} className="mt-4 w-full sm:w-auto bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 shadow-md">
            {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sourcing...</> : <><Rocket className="h-4 w-4 mr-2" />Source Leads</>}
          </Button>
        </CardContent>
      </Card>

      {/* Stage Filter */}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-sm font-semibold text-slate-700">{filteredLeads.length} of {leads.length} leads</h2>
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger className="h-8 w-48 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              {LIFECYCLE_STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button variant="ghost" size="sm" onClick={loadLeads}><RefreshCw className="h-3 w-3 mr-1" />Refresh</Button>
      </div>

      {/* Leads */}
      <div className="space-y-3">
        {filteredLeads.length === 0 && (
          <Card className="border-dashed border-2 border-violet-200 bg-gradient-to-br from-violet-50/40 via-white to-fuchsia-50/40 p-8 text-center">
            <div className="mx-auto h-14 w-14 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white shadow-md mb-3">
              <Users className="h-7 w-7" />
            </div>
            <h3 className="font-semibold text-slate-800">No leads yet</h3>
            <p className="text-sm text-slate-600 mt-1 mb-4">Pick a role above and run a search — or click <strong>Try Demo Mode</strong> to see example candidates.</p>
            <Button size="sm" onClick={() => setDemoMode(true)} className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700">
              <PlayCircle className="h-4 w-4 mr-1" /> Load Example Candidates
            </Button>
          </Card>
        )}
        {filteredLeads.map((lead) => {
          const stage = stageMeta(lead.lifecycle_stage);
          const stageIdx = LIFECYCLE_STAGES.findIndex((s) => s.key === lead.lifecycle_stage);
          const role = lead.role_key ? getRoleByKey(lead.role_key) : null;
          const progress = checklistProgress(lead);
          return (
            <Card key={lead.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <Badge variant="outline" className={scoreColor(lead.fit_score)}>
                        <Star className="h-3 w-3 mr-1" />Fit {lead.fit_score ?? "—"}
                      </Badge>
                      <Badge variant="outline" className={stage.color}>{stage.label}</Badge>
                      <Badge variant="secondary" className="text-xs">{lead.source_site}</Badge>
                      {role && <Badge variant="outline" className="text-[10px]">{role.label}</Badge>}
                    </div>
                    <h3 className="font-semibold text-sm line-clamp-2">{lead.headline || "Untitled posting"}</h3>
                    {lead.location && (
                      <p className="text-xs text-slate-100 mt-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />{lead.location}
                        {lead.years_experience != null && <span className="ml-2">· {lead.years_experience} yrs exp</span>}
                      </p>
                    )}

                    {/* Lifecycle stepper */}
                    <div className="mt-3 flex items-center gap-1 overflow-x-auto pb-1">
                      {LIFECYCLE_STAGES.slice(0, 9).map((s, i) => (
                        <div key={s.key} className="flex items-center shrink-0">
                          <div
                            className={`h-2 w-8 rounded-full ${i <= stageIdx ? "bg-violet-500" : "bg-slate-200"}`}
                            title={s.label}
                          />
                          {i < 8 && <ChevronRight className="h-3 w-3 text-slate-300" />}
                        </div>
                      ))}
                    </div>

                    {/* Checklist progress */}
                    <button
                      onClick={() => setChecklistLead(lead)}
                      className="mt-2 inline-flex items-center gap-2 text-xs text-violet-700 hover:text-violet-900 hover:underline"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Compliance packet: {progress.done}/{progress.all} complete ({progress.pct}%)
                    </button>

                    {lead.fit_reasoning && <p className="text-xs text-slate-500 mt-2 italic line-clamp-2">{lead.fit_reasoning}</p>}
                  </div>

                  <div className="flex flex-col gap-2 shrink-0 lg:w-48">
                    <Select value={lead.lifecycle_stage} onValueChange={(v) => updateStage(lead.id, v as LifecycleStageKey)}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {LIFECYCLE_STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button size="sm" onClick={() => setCoachLead(lead)} className="bg-violet-600 hover:bg-violet-700 w-full">
                      <Wand2 className="h-3 w-3 mr-1" />Hiring Coach
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => draftOutreach(lead)} className="w-full">
                      <Mail className="h-3 w-3 mr-1" />Outreach
                    </Button>
                    <Button size="sm" variant="outline" asChild className="w-full">
                      <a href={lead.source_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3 w-3 mr-1" />Source
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Outreach Dialog */}
      <Dialog open={!!outreachLead} onOpenChange={(o) => !o && setOutreachLead(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>AI Outreach Draft</DialogTitle>
            <DialogDescription>{outreachLead?.headline}</DialogDescription>
          </DialogHeader>
          {drafting ? (
            <div className="flex items-center justify-center py-8 text-sm text-foreground">
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />Drafting...
            </div>
          ) : (
            <>
              <Textarea value={outreachDraft} onChange={(e) => setOutreachDraft(e.target.value)} rows={10} className="text-sm" />
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => { navigator.clipboard.writeText(outreachDraft); toast.success("Copied"); }}>Copy</Button>
                <Button onClick={() => { if (outreachLead) updateStage(outreachLead.id, "screened"); setOutreachLead(null); }} className="bg-violet-600 hover:bg-violet-700">
                  Mark Screened
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Compliance Checklist Dialog */}
      <Dialog open={!!checklistLead} onOpenChange={(o) => !o && setChecklistLead(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Compliance Packet</DialogTitle>
            <DialogDescription>{checklistLead?.headline}</DialogDescription>
          </DialogHeader>
          {checklistLead && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {Object.keys(checklistLead.checklist || {}).length === 0 ? (
                STANDARD_COMPLIANCE_PACKET.map((item) => (
                  <label key={item} className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 cursor-pointer">
                    <Checkbox
                      checked={false}
                      onCheckedChange={(v) => updateChecklistItem(checklistLead, item, !!v)}
                    />
                    <span className="text-sm">{item}</span>
                  </label>
                ))
              ) : (
                Object.entries(checklistLead.checklist || {}).map(([item, done]) => (
                  <label key={item} className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 cursor-pointer">
                    <Checkbox
                      checked={!!done}
                      onCheckedChange={(v) => updateChecklistItem(checklistLead, item, !!v)}
                    />
                    <span className={`text-sm ${done ? "text-slate-400 line-through" : ""}`}>{item}</span>
                  </label>
                ))
              )}
              {checklistLead.role_key && getRoleByKey(checklistLead.role_key) && (
                <div className="mt-4 pt-3 border-t">
                  <p className="text-xs font-semibold text-slate-700 mb-2">Role-specific certs (reference only):</p>
                  <div className="flex flex-wrap gap-1">
                    {getRoleByKey(checklistLead.role_key)!.requiredCerts.map((c) => (
                      <Badge key={c} variant="outline" className="text-[10px]">{c}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Hiring Coach Drawer */}
      <HiringCoachDrawer
        open={!!coachLead}
        onOpenChange={(o) => !o && setCoachLead(null)}
        applicant={coachLead}
      />
    </motion.div>
  );
}

export default function ApplicantSourcingPage() {
  return (
    <RoleGate allowed={["admin"]} fallback={<div className="rounded-lg border bg-card shadow-sm transition-all duration-300 hover:shadow-md p-8 text-center text-sm text-gray-50">Admin access required.</div>}>
      <ApplicantSourcingInner />
    </RoleGate>
  );
}
