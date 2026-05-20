import { Fragment, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, ChevronDown, ChevronRight, ExternalLink, Search, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Cadence = "Daily" | "Weekly" | "Monthly" | "Quarterly" | "Annual";

interface Requirement {
  title: string;
  citation: string;
  owner: string;
  link?: string;
  /** Plain-language explanation of why this is on this cadence. */
  why: string;
  /** Concrete demo / scenario showing what "doing it" looks like. */
  example: string;
  /** If true, surface an AI Assist badge that links to the form (pre-fills narratives). */
  aiAssist?: boolean;
}

const REQUIREMENTS: Record<Cadence, Requirement[]> = {
  Daily: [
    {
      title: "EVV visit verification",
      citation: "21st Century Cures Act / ODM EVV",
      owner: "DSP / Scheduler",
      link: "/evv",
      why: "Every billable HPC/Personal Care visit must be electronically captured the same day. Unverified visits block your Medicaid claim and get flagged in Sandata exception reports.",
      example: "Maria (DSP) clocks in at Mr. Lee's home at 9:02 AM via the FocusOS mobile EVV app. Service code T1019, GPS confirms location. Clocks out at 1:00 PM. Visit auto-pushes to Sandata that night — billable Monday morning.",
    },
    {
      title: "HPC / T-log daily notes",
      citation: "OAC 5123-9-06",
      owner: "DSP",
      link: "/ehr",
      why: "Daily documentation is the legal record of service delivery. Missing notes = unbillable services + a finding during PCR.",
      example: "End of shift, Maria writes a 3-sentence T-log: 'Assisted Mr. Lee with bathing and meal prep. Completed community outing to the library per ISP goal #2. No incidents.' Auto-attached to his record.",
    },
    {
      title: "MUI 4-hour notification readiness",
      citation: "OAC 5123-17-02",
      owner: "QA / Owner",
      link: "/mui-reporting",
      why: "MUIs are event-driven, not scheduled — but the 4-hour clock means someone must be reachable every single day. This row is a daily readiness check, not a daily filing.",
      example: "At 11 PM a DSP calls: client fell, ER trip. The on-call QA Lead logs the MUI in ITS within 4 hours (by 3 AM). Daily standup the next morning confirms initial notification went through.",
    },
    {
      title: "Medication administration log (MAR)",
      citation: "OAC 5123-6-05",
      owner: "DSP / Nurse",
      link: "/ehr",
      why: "Every dose given (or refused) must be initialed the day it happens. A blank MAR cell is treated as a medication error in audit.",
      example: "8 AM — DSP gives Mr. Lee his Metformin 500mg, initials the MAR cell. 8 PM dose refused — circled with reason 'client declined, will retry'. Nurse reviews refusals weekly.",
    },
    {
      title: "Shift handoff / communication log",
      citation: "Best practice",
      owner: "DSP",
      why: "Prevents medication double-dosing, missed appointments, and behavior triggers from being lost between shifts. Not strictly required by rule but cited as best-practice during PCR.",
      example: "PM-shift DSP writes in the comm log: 'Mr. Lee anxious after phone call with family at 6 PM — used redirect strategy from BSP. Heads up tomorrow.' Morning DSP reads it before clock-in.",
    },
  ],
  Weekly: [
    {
      title: "Staffing ratios review",
      citation: "OAC 5123-9-06",
      owner: "Scheduler",
      link: "/scheduling",
      why: "Ratios per ISP must be met every shift. A weekly review catches patterns (Friday nights short-staffed) before they become a citation.",
      example: "Friday afternoon the scheduler runs the ratio report: 2 individuals required 1:1, one shift only had 1 DSP for both. Coverage gap logged, root cause = call-off, corrective plan emailed.",
    },
    {
      title: "Incident log reconciliation",
      citation: "OAC 5123-17-02",
      owner: "QA Lead",
      link: "/incident-reporting",
      why: "UIs (non-major) accumulate fast. A weekly reconciliation makes sure every shift note that mentioned an incident has a matching UI entry — and nothing slipped into the MUI threshold.",
      example: "QA Lead cross-checks T-logs vs UI log: finds 1 unreported skin tear from Tuesday. Adds the UI, notifies SSA, no MUI threshold crossed.",
    },
    {
      title: "BSP / ISP fidelity check",
      citation: "OAC 5123-4-02",
      owner: "QA Lead",
      link: "/ehr",
      why: "Plans only work if staff follow them. A weekly fidelity check confirms documented interventions match what was actually delivered.",
      example: "QA Lead pulls 3 random T-logs against the BSP. 2 of 3 used the redirect strategy correctly. The third DSP gets a 5-min retraining huddle.",
    },
    {
      title: "Timesheet / payroll prep",
      citation: "FLSA",
      owner: "HR",
      link: "/payroll-processing",
      why: "Bi-weekly payroll requires weekly timesheet approval to catch missed punches and overtime before the run.",
      example: "Sunday night HR closes the pay week. 4 missed clock-outs flagged, 3 confirmed via EVV GPS, 1 sent back to the DSP for correction.",
    },
  ],
  Monthly: [
    {
      title: "Medicaid waiver billing submission",
      citation: "OAC 5160-44",
      owner: "Billing",
      link: "/billing",
      why: "Most claims must be submitted within 30 days for clean adjudication; timely-filing limit is 365 days but cash flow dies if you wait.",
      example: "1st of the month: billing exports last month's EVV-verified visits to MITS. 142 claims totaling $48,200 submitted. 3 rejections fixed and resubmitted same week.",
    },
    {
      title: "Mock audit spot-check",
      citation: "Internal QA",
      owner: "QA Lead",
      link: "/mock-audit",
      why: "Monthly self-checks catch drift between annual self-assessments — and rehearse the audit reflex.",
      example: "QA Lead runs the Personnel File category on 3 random employees. Finds 1 expired CPR card. Renewed within 5 days, no real-world risk.",
    },
    {
      title: "Training compliance review",
      citation: "OAC 5123-2-09",
      owner: "HR",
      link: "/certifications",
      why: "Many trainings have rolling 12-month expirations. A monthly review prevents end-of-year scrambles.",
      example: "HR opens the Certifications dashboard: 4 DSPs have CPR expiring in 60 days, 2 have bloodborne pathogens expiring in 45. Auto-emails sent.",
    },
    {
      title: "MUI/UI trend review (interim)",
      citation: "OAC 5123-17-02",
      owner: "QA Lead",
      link: "/mui-reporting",
      why: "The annual analysis is required, but interim monthly reviews catch patterns early — e.g. a single client driving 60% of UIs.",
      example: "Monthly trend shows 7 UIs at one residential site, 5 involving the same individual on PM shift. Triggers a BSP revision before quarter-end.",
    },
    {
      title: "Vehicle / MVR check",
      citation: "OAC 5123-9-06",
      owner: "HR",
      link: "/mvr-tracker",
      why: "If staff transport individuals, monthly vehicle inspections and MVR pulls keep insurance valid and DODD happy.",
      example: "HR confirms 5 agency vehicles passed walk-around inspection. Pulls MVRs for 2 DSPs with new tickets — both still acceptable per policy.",
    },
    {
      title: "P&L close + cash flow review",
      citation: "GAAP",
      owner: "Finance",
      link: "/billing",
      why: "You cannot run a Medicaid agency on faith. Monthly P&L tells you whether your billable-hours-per-DSP is actually paying the bills.",
      example: "Owner reviews: revenue $52K, payroll $34K, overhead $11K. Margin 13% — flagged because target is 18%. Action: raise DSP utilization.",
    },
  ],
  Quarterly: [
    {
      title: "OTS metrics submission (where required)",
      citation: "OAC 5123-4-02",
      owner: "QA Lead",
      link: "/compliance",
      why: "Outcome Tracking System submissions feed county boards and DODD. Late or missing data shows up in your provider profile.",
      example: "End of Q1: QA Lead exports the 14 OTS metrics — community participation hours, employment outcomes, satisfaction surveys — submits via OTS portal.",
    },
    {
      title: "Site visit / environmental safety check",
      citation: "OAC 5123-9-06",
      owner: "QA Lead",
      link: "/site-prep",
      why: "Quarterly walk-throughs catch fire-extinguisher tags, smoke-detector batteries, exit clearance, food temps — the boring stuff that becomes citations.",
      example: "QA Lead walks the home: extinguisher tag expired 3 months ago, replaced same day; refrigerator temp 42°F (OK); egress clear. Logged with photos.",
    },
    {
      title: "Provider compliance review (DODD PCR prep)",
      citation: "DODD PCR",
      owner: "Owner / QA",
      link: "/digital-labor",
      why: "DODD's Provider Compliance Review is the big one. A quarterly mock review against the current PCR tool means no surprises when DODD shows up.",
      example: "Audit Specialist runs the 20-category PCR mock. Score: 92% — two categories below 80% (training records, BSP fidelity). 30-day corrective plan opened.",
    },
    {
      title: "Staff performance reviews (rolling)",
      citation: "Internal HR",
      owner: "HR",
      link: "/performance-reviews",
      why: "Quarterly rolling reviews mean every DSP gets feedback at least 4× a year — and you have written documentation if separation becomes necessary.",
      example: "HR completes reviews for 6 DSPs this quarter. One performance plan opened, two recognized for zero missed shifts in 90 days.",
    },
    {
      title: "MCO credentialing roster sync",
      citation: "Payer contracts",
      owner: "Credentialing",
      link: "/mco-credentialing",
      why: "Managed-care organizations require quarterly roster updates. A stale roster = denied claims for new hires you forgot to add.",
      example: "Credentialing exports the active roster to CareSource and Molina. 3 new DSPs added, 2 terminated. Confirmations filed.",
    },
  ],
  Annual: [
    {
      title: "Annual MUI / UI analysis report",
      citation: "OAC 5123-17-02",
      owner: "QA Lead / Owner",
      link: "/county-board-annual-report",
      why: "Required by rule (K). Must include trends, root causes, and policy/training changes made in response. Missing this = automatic finding at site review.",
      example: "QA Lead pulls all CY2025 MUIs/UIs: 18 total, 60% medication-related, 70% on PM shift. Action: new med-pass training + PM shift restructure. Report signed by Owner, filed, ready to show.",
      aiAssist: true,
    },
    {
      title: "Policy & procedure manual review",
      citation: "OAC 5123-2-08",
      owner: "Owner",
      link: "/compliance",
      why: "DODD expects evidence that your manual was reviewed at least annually — and updated to match current rule changes.",
      example: "Owner reviews the 14 P&Ps. Updates BSP procedure for the July 2025 rule change. Documents review date + signature on cover page.",
    },
    {
      title: "Self-assessment / mock audit",
      citation: "DODD guidance",
      owner: "QA Lead",
      link: "/mock-audit",
      why: "A full-scope annual self-assessment is best practice and recommended in DODD guidance. Feeds your corrective-action roadmap.",
      example: "Full Mock Audit run: 20 categories, 87% overall. 3 categories under 80% get formal corrective action plans before the real PCR window.",
    },
    {
      title: "Governing-body / leadership review",
      citation: "OAC 5123-2-08",
      owner: "Owner",
      link: "/leadership",
      why: "Annual leadership review documents that ownership is engaged in compliance, finances, and quality — not just delegating.",
      example: "Owner + advisory member meet, review the year: MUI trends, P&L, staff turnover, strategic plan. Minutes filed.",
    },
    {
      title: "Annual training refreshers (DSP / abuse / HIPAA)",
      citation: "OAC 5123-2-09",
      owner: "HR",
      link: "/dodd-compliance-training",
      why: "Multiple required trainings have a 12-month refresh: abuse/neglect, HIPAA, bloodborne pathogens, etc. Track once, certify once a year.",
      example: "HR assigns 8 modules in the LMS to all 14 DSPs in January. By February, 13/14 complete. Last DSP completes on day 30 with a reminder email.",
    },
    {
      title: "1099 / W-2 filings",
      citation: "IRS",
      owner: "Finance",
      link: "/payroll-processing",
      why: "Federal deadline: January 31. Late filings = per-form penalties.",
      example: "Finance generates W-2s for 14 employees and 1099-NECs for 3 contractors via the payroll integration. Submitted to IRS + mailed by Jan 28.",
    },
    {
      title: "Insurance renewals (GL, auto, workers' comp)",
      citation: "Carrier",
      owner: "Owner",
      why: "Most policies renew annually. Lapsed coverage = loss of DODD certification AND personal liability exposure.",
      example: "Owner reviews quotes 60 days before renewal: GL premium up 8%, auto flat, workers' comp down due to clean experience-mod. Binders signed before lapse.",
    },
    {
      title: "Business credit / financial review",
      citation: "Internal",
      owner: "Finance",
      link: "/billing",
      why: "Annual review of business credit profile, cash reserves, and growth plan keeps you fundable when expansion or a slow-pay quarter hits.",
      example: "Finance pulls D&B + Experian Business reports, confirms tradelines reporting. Reserves at 1.8 months — target is 3, savings plan adjusted.",
    },
  ],
};

const CADENCES: Cadence[] = ["Daily", "Weekly", "Monthly", "Quarterly", "Annual"];

const CADENCE_COLOR: Record<Cadence, string> = {
  Daily: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  Weekly: "bg-sky-500/10 text-sky-600 border-sky-500/20",
  Monthly: "bg-violet-500/10 text-violet-600 border-violet-500/20",
  Quarterly: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  Annual: "bg-rose-500/10 text-rose-600 border-rose-500/20",
};

export default function ReportingCalendarPage() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Cadence | "All">("Daily");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result: Array<{ cadence: Cadence; req: Requirement }> = [];
    const cadences = tab === "All" ? CADENCES : [tab];
    cadences.forEach((c) => {
      REQUIREMENTS[c].forEach((req) => {
        if (
          !q ||
          req.title.toLowerCase().includes(q) ||
          req.citation.toLowerCase().includes(q) ||
          req.owner.toLowerCase().includes(q) ||
          req.why.toLowerCase().includes(q) ||
          req.example.toLowerCase().includes(q)
        ) {
          result.push({ cadence: c, req });
        }
      });
    });
    return result;
  }, [query, tab]);

  const totals = CADENCES.reduce(
    (acc, c) => ({ ...acc, [c]: REQUIREMENTS[c].length }),
    {} as Record<Cadence, number>,
  );

  return (
    <div className="container mx-auto px-4 py-6 space-y-6 max-w-6xl">
      <PageHeader
        title="Reporting Calendar"
        subtitle="Every required report and submission organized by cadence — daily, weekly, monthly, quarterly, and annual. Click any row to see why it matters and a real-world example."
        icon={CalendarClock}
        phase="sustain"
        badge={<Badge variant="outline">Static seed data</Badge>}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {CADENCES.map((c) => (
          <Card key={c} className="cursor-pointer hover:shadow-md transition" onClick={() => setTab(c)}>
            <CardContent className="p-4">
              <div className={`inline-flex px-2 py-0.5 rounded text-xs border ${CADENCE_COLOR[c]}`}>{c}</div>
              <div className="mt-2 text-2xl font-bold text-foreground">{totals[c]}</div>
              <div className="text-xs text-muted-foreground">requirements</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <CardTitle className="text-base">Requirements</CardTitle>
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 absolute left-2.5 top-2.5 text-muted-foreground" />
              <Input
                placeholder="Search requirement, citation, owner, scenario…"
                className="pl-8"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as Cadence | "All")}>
            <TabsList className="flex flex-wrap h-auto">
              {CADENCES.map((c) => (
                <TabsTrigger key={c} value={c}>{c}</TabsTrigger>
              ))}
              <TabsTrigger value="All">All</TabsTrigger>
            </TabsList>

            <TabsContent value={tab} className="mt-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-2 pr-2 font-medium w-6"></th>
                      <th className="py-2 pr-3 font-medium">Cadence</th>
                      <th className="py-2 pr-3 font-medium">Requirement</th>
                      <th className="py-2 pr-3 font-medium">Citation</th>
                      <th className="py-2 pr-3 font-medium">Owner</th>
                      <th className="py-2 pr-3 font-medium">Tool</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(({ cadence, req }, i) => {
                      const key = `${cadence}-${i}`;
                      const isOpen = expanded.has(key);
                      return (
                        <Fragment key={key}>
                          <tr
                            key={key}
                            className="border-b last:border-0 hover:bg-muted/40 cursor-pointer"
                            onClick={() => toggle(key)}
                          >
                            <td className="py-2 pr-2 align-top">
                              {isOpen ? (
                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                              )}
                            </td>
                            <td className="py-2 pr-3 align-top">
                              <span className={`inline-flex px-2 py-0.5 rounded text-xs border ${CADENCE_COLOR[cadence]}`}>
                                {cadence}
                              </span>
                            </td>
                            <td className="py-2 pr-3 font-medium text-foreground align-top">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span>{req.title}</span>
                                {req.aiAssist && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium border border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300">
                                    <Sparkles className="h-2.5 w-2.5" />
                                    AI Assist
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-2 pr-3 text-muted-foreground align-top">{req.citation}</td>
                            <td className="py-2 pr-3 text-muted-foreground align-top">{req.owner}</td>
                            <td className="py-2 pr-3 align-top" onClick={(e) => e.stopPropagation()}>
                              {req.link ? (
                                <Button asChild size="sm" variant="ghost">
                                  <Link to={req.link}>
                                    Open <ExternalLink className="h-3 w-3 ml-1" />
                                  </Link>
                                </Button>
                              ) : (
                                <span className="text-xs text-muted-foreground">—</span>
                              )}
                            </td>
                          </tr>
                          {isOpen && (
                            <tr key={`${key}-detail`} className="border-b last:border-0 bg-muted/20">
                              <td></td>
                              <td colSpan={5} className="py-3 pr-4 space-y-2">
                                <div>
                                  <p className="text-xs font-semibold text-foreground">Why it's on this cadence</p>
                                  <p className="text-xs text-muted-foreground">{req.why}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-foreground">Demo scenario</p>
                                  <p className="text-xs text-muted-foreground">{req.example}</p>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-muted-foreground">
                          No requirements match your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Seed list based on OAC 5123, ODM EVV, and DODD guidance. Live due-dates and ownership routing wire up in the
        next iteration.
      </p>
    </div>
  );
}
