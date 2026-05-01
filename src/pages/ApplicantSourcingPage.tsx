import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Sparkles, Mail, ExternalLink, Loader2, MapPin, Star, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RoleGate } from "@/components/RoleGate";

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
  created_at: string;
};

const KEYWORDS = [
  "Direct Support Professional",
  "DSP caregiver",
  "QIDP DD waiver",
  "Home Health Aide",
  "STNA caregiver",
  "Behavior Technician DD",
];

function ApplicantSourcingInner() {
  const navigate = useNavigate();
  const [zip, setZip] = useState("");
  const [keyword, setKeyword] = useState(KEYWORDS[0]);
  const [limit, setLimit] = useState("10");
  const [loading, setLoading] = useState(false);
  const [leads, setLeads] = useState<ApplicantLead[]>([]);
  const [outreachLead, setOutreachLead] = useState<ApplicantLead | null>(null);
  const [outreachDraft, setOutreachDraft] = useState("");
  const [drafting, setDrafting] = useState(false);

  const loadLeads = async () => {
    const { data, error } = await supabase
      .from("applicant_leads")
      .select("*")
      .order("fit_score", { ascending: false, nullsFirst: false })
      .limit(50);
    if (error) {
      toast.error("Failed to load leads: " + error.message);
      return;
    }
    setLeads((data as ApplicantLead[]) || []);
  };

  useEffect(() => { loadLeads(); }, []);

  const handleSearch = async () => {
    if (!/^\d{5}$/.test(zip)) {
      toast.error("Enter a valid 5-digit ZIP code");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-applicant-leads", {
        body: { zipCode: zip, keyword, limit: parseInt(limit) },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(`Sourced ${data?.count || 0} new leads`);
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
      const prompt = `Draft a brief, warm, professional outreach message (under 120 words) to a potential DSP candidate.
Their post: "${lead.headline}"
Location: ${lead.location || "unknown"}
Experience: ${lead.years_experience ?? "unknown"} years
Certifications: ${(lead.certifications || []).join(", ") || "none listed"}

Write as a hiring manager at an Ohio DODD-certified HCBS agency. Mention competitive pay, supportive team, and invite them to a quick chat. Sign as "Hiring Team".`;

      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: { messages: [{ role: "user", content: prompt }] },
      });
      if (error) throw error;
      const text = data?.message || data?.response || data?.content || "";
      setOutreachDraft(text || "AI draft unavailable. Try again.");
    } catch (e) {
      setOutreachDraft("Failed to draft. " + (e instanceof Error ? e.message : ""));
    } finally {
      setDrafting(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("applicant_leads").update({ outreach_status: status }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Status updated"); loadLeads(); }
  };

  const scoreColor = (score: number | null) => {
    if (!score) return "bg-gray-100 text-gray-700";
    if (score >= 75) return "bg-green-100 text-green-700 border-green-300";
    if (score >= 50) return "bg-amber-100 text-amber-700 border-amber-300";
    return "bg-rose-100 text-rose-700 border-rose-300";
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-6xl">
      <div className="flex items-center gap-2 sm:gap-4 mb-4 sm:mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-500" />
            Applicant Sourcing
          </h1>
          <p className="text-xs sm:text-sm text-gray-950">AI-powered DSP & caregiver lead sourcing from public job boards</p>
        </div>
      </div>

      <Card className="mb-6 border-violet-200 bg-gradient-to-br from-violet-50/50 to-white">
        <CardHeader>
          <CardTitle className="text-base">Search public job boards</CardTitle>
          <CardDescription>Indeed · ZipRecruiter · SimplyHired — AI scores fit for your agency</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <Label htmlFor="zip" className="text-xs">ZIP Code</Label>
              <Input id="zip" placeholder="44101" value={zip} onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))} maxLength={5} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="keyword" className="text-xs">Role / Keyword</Label>
              <Select value={keyword} onValueChange={setKeyword}>
                <SelectTrigger id="keyword"><SelectValue /></SelectTrigger>
                <SelectContent>{KEYWORDS.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
              </Select>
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
          <Button onClick={handleSearch} disabled={loading} className="mt-4 w-full sm:w-auto bg-violet-600 hover:bg-violet-700">
            {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sourcing...</> : <><Search className="h-4 w-4 mr-2" />Source Leads</>}
          </Button>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-muted-foreground">{leads.length} leads in pipeline</h2>
        <Button variant="ghost" size="sm" onClick={loadLeads}><RefreshCw className="h-3 w-3 mr-1" />Refresh</Button>
      </div>

      <div className="space-y-3">
        {leads.length === 0 && (
          <Card className="rounded-lg border bg-card shadow-sm transition-all duration-300 hover:shadow-md p-8 text-center text-sm text-gray-50">
            No leads yet. Run a search above to source candidates.
          </Card>
        )}
        {leads.map((lead) => (
          <Card key={lead.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Badge variant="outline" className={scoreColor(lead.fit_score)}>
                      <Star className="h-3 w-3 mr-1" />Fit {lead.fit_score ?? "—"}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">{lead.source_site}</Badge>
                    <Badge variant="outline" className="text-xs capitalize">{lead.outreach_status}</Badge>
                  </div>
                  <h3 className="font-semibold text-sm line-clamp-2">{lead.headline || "Untitled posting"}</h3>
                  {lead.location && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />{lead.location}
                      {lead.years_experience != null && <span className="ml-2">· {lead.years_experience} yrs exp</span>}
                    </p>
                  )}
                  {lead.certifications && lead.certifications.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {lead.certifications.map(c => <Badge key={c} variant="outline" className="text-[10px] py-0">{c}</Badge>)}
                    </div>
                  )}
                  {lead.fit_reasoning && <p className="text-xs text-muted-foreground mt-2 italic line-clamp-2">{lead.fit_reasoning}</p>}
                </div>
                <div className="flex sm:flex-col gap-2 shrink-0">
                  <Button size="sm" variant="outline" asChild>
                    <a href={lead.source_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-3 w-3 mr-1" />View</a>
                  </Button>
                  <Button size="sm" onClick={() => draftOutreach(lead)} className="bg-violet-600 hover:bg-violet-700">
                    <Mail className="h-3 w-3 mr-1" />Draft Outreach
                  </Button>
                  <Select value={lead.outreach_status} onValueChange={(v) => updateStatus(lead.id, v)}>
                    <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="responded">Responded</SelectItem>
                      <SelectItem value="hired">Hired</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!outreachLead} onOpenChange={(o) => !o && setOutreachLead(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>AI Outreach Draft</DialogTitle>
            <DialogDescription>{outreachLead?.headline}</DialogDescription>
          </DialogHeader>
          {drafting ? (
            <div className="flex items-center justify-center py-8 text-sm text-gray-950">
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />Drafting...
            </div>
          ) : (
            <>
              <Textarea value={outreachDraft} onChange={(e) => setOutreachDraft(e.target.value)} rows={10} className="text-sm" />
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => { navigator.clipboard.writeText(outreachDraft); toast.success("Copied"); }}>Copy</Button>
                <Button onClick={() => { if (outreachLead) updateStatus(outreachLead.id, "contacted"); setOutreachLead(null); }} className="bg-violet-600 hover:bg-violet-700">
                  Mark Contacted
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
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
