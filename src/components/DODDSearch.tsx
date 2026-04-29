import { useState, FormEvent } from "react";
import { Search, Sparkles, Loader2, BookOpen, FileText, ExternalLink, Filter, X, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SuggestedQuestion {
  q: string;
  filters: string[]; // matches QuickFilter id; empty = always show
}

const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  { q: "What are the OAC 5123 staff training requirements?", filters: ["dsp", "cert"] },
  { q: "How do I report a Major Unusual Incident (MUI)?", filters: ["mui"] },
  { q: "What documentation is required for an ISP?", filters: ["isp"] },
  { q: "What are the medication administration rules?", filters: ["dsp", "cert"] },
  { q: "What system do I use to bill non-medical transportation (NMT) vs NEMT?", filters: ["nmt", "evv"] },
  { q: "How do I bill Community Inclusion / Community Integration under the IO waiver?", filters: ["community", "waivers", "evv"] },
  { q: "What BCI/FBI background checks are required for DSPs and how often?", filters: ["background", "dsp"] },
  { q: "Where is the closest Ohio Webcheck provider to ZIP 43215?", filters: ["webcheck", "background"] },
  { q: "How does Medicaid (ODM) billing differ from DODD waiver billing?", filters: ["medicaid", "evv"] },
  { q: "When does Medicare cover services for a dual-eligible DD individual?", filters: ["medicare"] },
  { q: "What are the Level 1 vs IO vs SELF waiver service limits?", filters: ["waivers"] },
  { q: "What OTS outcomes must I track and report?", filters: ["isp"] },
  { q: "How do I become a DODD-certified agency provider?", filters: ["cert"] },
  { q: "What documents must I bring to a Webcheck appointment?", filters: ["webcheck", "background"] },
];

interface QuickFilter {
  id: string;
  label: string;
  scope: string;
  color: string;
}

const QUICK_FILTERS: QuickFilter[] = [
  {
    id: "waivers",
    label: "Waivers",
    scope: "DODD waivers (Level 1, SELF, Individual Options/IO) — eligibility, services, span of services, and waiver-specific rules under OAC 5123",
    color: "border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20",
  },
  {
    id: "isp",
    label: "ISP / Outcome Tracking",
    scope: "Individual Service Plans (ISP), outcome tracking, OTS data, and OAC 5123-4-02 ISP requirements",
    color: "border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20",
  },
  {
    id: "mui",
    label: "MUI / UI Reporting",
    scope: "Major Unusual Incident (MUI) and Unusual Incident (UI) reporting under OAC 5123-17-02",
    color: "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300 hover:bg-red-500/20",
  },
  {
    id: "evv",
    label: "EVV / Billing",
    scope: "Electronic Visit Verification (EVV), DODD waiver billing, Sandata, claims, and HCPCS codes",
    color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20",
  },
  {
    id: "cert",
    label: "Provider Certification",
    scope: "DODD provider certification, agency vs. independent provider rules, and OAC 5123-2-08 / 5123-2-09 certification standards",
    color: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20",
  },
  {
    id: "dsp",
    label: "DSP Training",
    scope: "Direct Support Professional (DSP) training, initial and annual requirements, CPR/First Aid, and OAC 5123-2-09",
    color: "border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20",
  },
  {
    id: "nmt",
    label: "NMT / Transportation",
    scope: "Non-Medical Transportation (NMT) under DODD waivers vs. Non-Emergency Medical Transportation (NEMT) under ODM Medicaid — billing systems, HCPCS codes (T2003/A0080), documentation, and trip logs",
    color: "border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20",
  },
  {
    id: "community",
    label: "Community Integration",
    scope: "Community Inclusion, Community Integration, Adult Day Services, Vocational Habilitation, and HCBS Settings Rule compliance under OAC 5123-9-17 and 5123-9-14",
    color: "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-300 hover:bg-green-500/20",
  },
  {
    id: "background",
    label: "Background Checks",
    scope: "BCI and FBI background checks, Ohio Webcheck process, ORC 109.572, OAC 5123-2-02 disqualifying offenses, registry checks (Abuser Registry, Nurse Aide Registry, OIG, SAM), and renewal frequency for DSPs/QIDPs/contractors",
    color: "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-300 hover:bg-orange-500/20",
  },
  {
    id: "webcheck",
    label: "Webcheck Locator",
    scope: "Finding Ohio Attorney General Webcheck fingerprinting locations by ZIP code, city, or county. Direct users to https://www.ohioattorneygeneral.gov/webcheck for the official locator and explain what to bring (ID, agency code, payment)",
    color: "border-pink-500/40 bg-pink-500/10 text-pink-700 dark:text-pink-300 hover:bg-pink-500/20",
  },
  {
    id: "medicaid",
    label: "Medicaid / ODM",
    scope: "Ohio Medicaid (ODM) eligibility, MyCare Ohio, Managed Care Plans (MCO/MCP), state plan vs waiver services, PNM/MITS billing, and how ODM rules interact with DODD waivers",
    color: "border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20",
  },
  {
    id: "medicare",
    label: "Medicare",
    scope: "Medicare coverage for dual-eligible DD individuals, Medicare vs Medicaid coordination of benefits, Medicare-covered home health/SNF/DME, and what DODD waivers do NOT cover when Medicare is primary",
    color: "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20",
  },
];

interface Citation {
  type: "OAC" | "DODD" | "ORC" | "OTHER";
  reference: string; // e.g. "OAC 5123-2-08" or "DODD MUI Reporting Guidance"
  excerpt?: string;
  url?: string;
}

function buildUrl(c: Citation): string | undefined {
  if (c.url) return c.url;
  const ref = c.reference.trim();
  // OAC 5123-2-08 → https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08
  const oacMatch = ref.match(/OAC\s*(\d{3,4}[-:]\d+[-:]\d+(?:[-:]\d+)?)/i);
  if (oacMatch) {
    const slug = oacMatch[1].replace(/:/g, "-");
    return `https://codes.ohio.gov/ohio-administrative-code/rule-${slug}`;
  }
  // ORC section 5123.081 → https://codes.ohio.gov/ohio-revised-code/section-5123.081
  const orcMatch = ref.match(/ORC\s*(?:section\s*)?(\d+\.\d+)/i);
  if (orcMatch) return `https://codes.ohio.gov/ohio-revised-code/section-${orcMatch[1]}`;
  if (c.type === "DODD") return "https://dodd.ohio.gov/";
  return undefined;
}

function parseCitations(raw: string): { answer: string; citations: Citation[] } {
  // Look for a fenced ```json SOURCES block at the end, or a SOURCES_JSON: {...} marker.
  const fenceMatch = raw.match(/```json\s*SOURCES\s*\n([\s\S]*?)\n```/i);
  const inlineMatch = !fenceMatch && raw.match(/SOURCES_JSON:\s*(\[[\s\S]*?\])\s*$/);
  let citations: Citation[] = [];
  let cleaned = raw;

  const jsonBlob = fenceMatch?.[1] ?? inlineMatch?.[1];
  if (jsonBlob) {
    try {
      const parsed = JSON.parse(jsonBlob);
      if (Array.isArray(parsed)) {
        citations = parsed
          .filter((c) => c && typeof c.reference === "string")
          .map((c) => ({
            type: (["OAC", "DODD", "ORC", "OTHER"].includes(c.type) ? c.type : "OTHER") as Citation["type"],
            reference: String(c.reference),
            excerpt: typeof c.excerpt === "string" ? c.excerpt : undefined,
            url: typeof c.url === "string" ? c.url : undefined,
          }));
      }
    } catch {
      // fall through — leave citations empty, keep original answer text
    }
    cleaned = raw.replace(fenceMatch?.[0] ?? inlineMatch?.[0] ?? "", "").trim();
  }
  return { answer: cleaned, citations };
}

const TYPE_STYLES: Record<Citation["type"], string> = {
  OAC: "border-purple-500/30 bg-purple-500/5 text-purple-700 dark:text-purple-300",
  ORC: "border-indigo-500/30 bg-indigo-500/5 text-indigo-700 dark:text-indigo-300",
  DODD: "border-blue-500/30 bg-blue-500/5 text-blue-700 dark:text-blue-300",
  OTHER: "border-muted bg-muted/30 text-muted-foreground",
};

export function DODDSearch() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [citations, setCitations] = useState<Citation[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<QuickFilter | null>(null);

  const ask = async (question: string, filter: QuickFilter | null = activeFilter) => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer(null);
    setCitations([]);
    try {
      const focus = filter
        ? `\nTOPIC FOCUS: Prioritize guidance about ${filter.scope}. Frame the answer through this lens.\n`
        : "";
      const scopedQuestion = `SCOPE: Answer ONLY if this question relates to Ohio DODD provider operations or directly adjacent compliance topics, including: OAC 5123 rules, DODD waivers (Level 1, SELF, IO), DSP/QIDP requirements, MUI/UI reporting, ISP/Outcome Tracking, DODD provider certification, DODD billing/EVV, Non-Medical Transportation (NMT) vs NEMT, Community Inclusion/Integration, Adult Day & Vocational Hab, HCBS Settings Rule, BCI/FBI background checks and Ohio Webcheck (including locating Webcheck providers by ZIP/city/county via https://www.ohioattorneygeneral.gov/webcheck), Ohio Medicaid (ODM)/MyCare/MCO billing as it relates to DD providers, and Medicare coordination for dual-eligible DD individuals.${focus}

If the question is clearly outside this scope (e.g. unrelated HR, marketing, general tax), respond with exactly:
"This DODD Search is scoped to Ohio DODD, OAC 5123, and directly related Medicaid/Medicare/background-check topics for DD providers. Please rephrase your question."

For Webcheck locator questions, ALWAYS direct the user to the official Ohio AG locator (https://www.ohioattorneygeneral.gov/webcheck) and remind them to bring photo ID, the requesting agency's reason code, and payment. Do not invent specific Webcheck addresses.

CITATIONS REQUIREMENT (MANDATORY when you answer):
After your prose answer, append a fenced JSON block listing the specific Ohio DODD / OAC 5123 / ORC sources you relied on. Use this exact format and nothing else after it:

\`\`\`json SOURCES
[
  {
    "type": "OAC" | "ORC" | "DODD" | "OTHER",
    "reference": "OAC 5123-2-08",
    "excerpt": "Short paraphrase of the rule (≤140 chars)",
    "url": "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08"
  }
]
\`\`\`

- Cite 1–5 sources, most relevant first.
- Use real OAC chapter 5123 rule numbers (e.g. 5123-2-02, 5123-2-08, 5123-9-33, 5123-17-02). Do not invent rule numbers.
- For DODD policy/guidance docs without a rule number, use type "DODD" and a descriptive reference (e.g. "DODD MUI/UI Rule and Reporting Guidance").
- If you cannot cite a real rule for some part of the answer, omit that part rather than fabricating a citation.

QUESTION: ${question}`;

      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          type: "chat",
          messages: [{ role: "user", content: scopedQuestion }],
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const raw = data?.content || "No answer returned.";
      const parsed = parseCitations(raw);
      setAnswer(parsed.answer);
      setCitations(parsed.citations);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Search failed";
      toast.error(msg);
      setAnswer(null);
      setCitations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(query);
  };

  const clearSearch = () => {
    setQuery("");
    setAnswer(null);
    setCitations([]);
    setActiveFilter(null);
  };

  return (
    <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-background to-blue-500/5">
      <CardContent className="py-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-md shadow-purple-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Ask a DODD Question</h3>
            <p className="text-xs text-muted-foreground">
              AI-powered answers grounded in OAC 5123 & DODD guidance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className={`inline-flex items-center gap-1.5 text-xs font-medium rounded-full border px-3 py-1 transition-colors ${
                  activeFilter
                    ? activeFilter.color
                    : "border-muted bg-muted/30 text-muted-foreground hover:bg-muted/60"
                }`}
              >
                <Filter className="w-3 h-3" />
                {activeFilter ? activeFilter.label : "Focus topic"}
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-[320px] p-2">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground px-1 pb-1.5">
                Filter by topic
              </div>
              <div className="grid grid-cols-2 gap-1">
                {QUICK_FILTERS.map((f) => {
                  const active = activeFilter?.id === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActiveFilter(active ? null : f)}
                      className={`text-xs font-medium rounded-md border px-2 py-1.5 text-left transition-colors ${
                        active
                          ? f.color + " ring-1 ring-current/40"
                          : "border-muted bg-muted/20 text-foreground/80 hover:bg-muted/60"
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
          {activeFilter && (
            <button
              type="button"
              onClick={() => setActiveFilter(null)}
              className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5"
            >
              <X className="w-3 h-3" /> Clear focus
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={activeFilter ? `Ask about ${activeFilter.label}...` : "e.g. How often must DSPs renew CPR certification?"}
              className="pl-9 pr-9"
              disabled={loading}
            />
            {query && !loading && (
              <button
                type="button"
                aria-label="Clear input"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <Button
            type="submit"
            disabled={loading || !query.trim()}
            className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white shadow-md"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-1" /> Asking…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-1" /> Ask
              </>
            )}
          </Button>
          {(query || answer || citations.length > 0 || activeFilter) && !loading && (
            <Button
              type="button"
              variant="outline"
              onClick={clearSearch}
              className="w-full sm:w-auto border-destructive/40 text-destructive hover:bg-destructive/10"
              title="Clear question and answer"
            >
              <X className="w-4 h-4 mr-1" /> Clear
            </Button>
          )}
        </form>

        {!answer && !loading && (() => {
          const visible = activeFilter
            ? SUGGESTED_QUESTIONS.filter((s) => s.filters.includes(activeFilter.id))
            : SUGGESTED_QUESTIONS;
          if (visible.length === 0) return null;
          return (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground shrink-0">
                {activeFilter ? `${activeFilter.label} questions:` : "Try:"}
              </span>
              <Select
                value=""
                onValueChange={(q) => {
                  if (!q) return;
                  setQuery(q);
                  ask(q);
                }}
              >
                <SelectTrigger className="h-9 text-xs bg-background/60 border-purple-500/30 hover:border-purple-500/50">
                  <SelectValue placeholder="Choose a suggested question..." />
                </SelectTrigger>
                <SelectContent className="max-w-[90vw]">
                  {visible.map((s) => (
                    <SelectItem key={s.q} value={s.q} className="text-xs">
                      {s.q}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          );
        })()}

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 text-sm text-muted-foreground py-3"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              Searching DODD guidance...
            </motion.div>
          )}

          {answer && !loading && (
            <motion.div
              key="answer"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-lg border border-purple-500/20 bg-background/60 p-4 space-y-4"
            >
              <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                <BookOpen className="w-3.5 h-3.5" />
                <span>AI Compliance Answer</span>
              </div>
              <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground">
                <ReactMarkdown>{answer}</ReactMarkdown>
              </div>

              {citations.length > 0 && (
                <div className="border-t border-purple-500/15 pt-3">
                  <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-foreground">
                    <FileText className="w-3.5 h-3.5 text-purple-500" />
                    Sources used ({citations.length})
                  </div>
                  <ol className="space-y-2">
                    {citations.map((c, i) => {
                      const url = buildUrl(c);
                      const Body = (
                        <div className={`rounded-md border px-3 py-2 ${TYPE_STYLES[c.type]}`}>
                          <div className="flex items-start gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wide opacity-70 mt-0.5">
                              {i + 1}.
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant="outline" className="h-4 px-1 text-[9px] font-bold">
                                  {c.type}
                                </Badge>
                                <span className="text-xs font-semibold text-foreground break-words">
                                  {c.reference}
                                </span>
                                {url && <ExternalLink className="w-3 h-3 opacity-60" />}
                              </div>
                              {c.excerpt && (
                                <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                                  {c.excerpt}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                      return (
                        <li key={`${c.reference}-${i}`}>
                          {url ? (
                            <a href={url} target="_blank" rel="noopener noreferrer" className="block hover:opacity-90 transition-opacity">
                              {Body}
                            </a>
                          ) : (
                            Body
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}

              <p className="text-[10px] text-muted-foreground italic">
                AI-generated. {citations.length > 0 ? "Verify each citation against the linked official source." : "Verify against official OAC and DODD guidance before acting."}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
