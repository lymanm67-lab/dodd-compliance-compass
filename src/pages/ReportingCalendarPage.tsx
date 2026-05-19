import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, ExternalLink, Search } from "lucide-react";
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
  notes?: string;
}

const REQUIREMENTS: Record<Cadence, Requirement[]> = {
  Daily: [
    { title: "EVV visit verification", citation: "21st Century Cures Act / ODM EVV", owner: "DSP / Scheduler", link: "/evv" },
    { title: "HPC / T-log daily notes", citation: "OAC 5123-9-06", owner: "DSP", link: "/ehr" },
    { title: "MUI 4-hour initial notification", citation: "OAC 5123-17-02", owner: "QA / Owner", link: "/mui-reporting" },
    { title: "Medication administration log (MAR)", citation: "OAC 5123-6-05", owner: "DSP / Nurse", link: "/ehr" },
    { title: "Shift handoff / communication log", citation: "Best practice", owner: "DSP" },
  ],
  Weekly: [
    { title: "Staffing ratios review", citation: "OAC 5123-9-06", owner: "Scheduler", link: "/scheduling" },
    { title: "Incident log reconciliation", citation: "OAC 5123-17-02", owner: "QA Lead", link: "/incident-reporting" },
    { title: "BSP / ISP fidelity check", citation: "OAC 5123-4-02", owner: "QA Lead", link: "/ehr" },
    { title: "Timesheet / payroll prep", citation: "FLSA", owner: "HR", link: "/payroll-processing" },
  ],
  Monthly: [
    { title: "Medicaid waiver billing submission", citation: "OAC 5160-44", owner: "Billing", link: "/billing" },
    { title: "Mock audit spot-check", citation: "Internal QA", owner: "QA Lead", link: "/mock-audit" },
    { title: "Training compliance review", citation: "OAC 5123-2-09", owner: "HR", link: "/certifications" },
    { title: "MUI/UI trend review (interim)", citation: "OAC 5123-17-02", owner: "QA Lead", link: "/mui-reporting" },
    { title: "Vehicle / MVR check", citation: "OAC 5123-9-06", owner: "HR", link: "/mvr-tracker" },
    { title: "P&L close + cash flow review", citation: "GAAP", owner: "Finance", link: "/billing" },
  ],
  Quarterly: [
    { title: "OTS metrics submission (where required)", citation: "OAC 5123-4-02", owner: "QA Lead", link: "/compliance" },
    { title: "Site visit / environmental safety check", citation: "OAC 5123-9-06", owner: "QA Lead", link: "/site-prep" },
    { title: "Provider compliance review (DODD PCR prep)", citation: "DODD PCR", owner: "Owner / QA", link: "/digital-labor" },
    { title: "Staff performance reviews (rolling)", citation: "Internal HR", owner: "HR", link: "/performance-reviews" },
    { title: "MCO credentialing roster sync", citation: "Payer contracts", owner: "Credentialing", link: "/mco-credentialing" },
  ],
  Annual: [
    { title: "Annual MUI / UI analysis report", citation: "OAC 5123-17-02", owner: "QA Lead / Owner", link: "/mui-reporting" },
    { title: "Policy & procedure manual review", citation: "OAC 5123-2-08", owner: "Owner", link: "/compliance" },
    { title: "Self-assessment / mock audit", citation: "DODD guidance", owner: "QA Lead", link: "/mock-audit" },
    { title: "Governing-body / leadership review", citation: "OAC 5123-2-08", owner: "Owner", link: "/leadership" },
    { title: "Annual training refreshers (DSP / abuse / HIPAA)", citation: "OAC 5123-2-09", owner: "HR", link: "/dodd-compliance-training" },
    { title: "1099 / W-2 filings", citation: "IRS", owner: "Finance", link: "/payroll-processing" },
    { title: "Insurance renewals (GL, auto, workers' comp)", citation: "Carrier", owner: "Owner" },
    { title: "Business credit / financial review", citation: "Internal", owner: "Finance", link: "/billing" },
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
  const [tab, setTab] = useState<Cadence | "All">("All");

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
          req.owner.toLowerCase().includes(q)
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
        subtitle="Every required report and submission organized by cadence — daily, weekly, monthly, quarterly, and annual."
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
                placeholder="Search requirement, citation, owner…"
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
              <TabsTrigger value="All">All</TabsTrigger>
              {CADENCES.map((c) => (
                <TabsTrigger key={c} value={c}>{c}</TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={tab} className="mt-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-2 pr-3 font-medium">Cadence</th>
                      <th className="py-2 pr-3 font-medium">Requirement</th>
                      <th className="py-2 pr-3 font-medium">Citation</th>
                      <th className="py-2 pr-3 font-medium">Owner</th>
                      <th className="py-2 pr-3 font-medium">Tool</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(({ cadence, req }, i) => (
                      <tr key={`${cadence}-${i}`} className="border-b last:border-0 hover:bg-muted/40">
                        <td className="py-2 pr-3">
                          <span className={`inline-flex px-2 py-0.5 rounded text-xs border ${CADENCE_COLOR[cadence]}`}>
                            {cadence}
                          </span>
                        </td>
                        <td className="py-2 pr-3 font-medium text-foreground">{req.title}</td>
                        <td className="py-2 pr-3 text-muted-foreground">{req.citation}</td>
                        <td className="py-2 pr-3 text-muted-foreground">{req.owner}</td>
                        <td className="py-2 pr-3">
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
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-muted-foreground">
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
        Seed list based on OAC 5123, ODM EVV, and DODD guidance. Live due-dates and ownership routing can be wired in
        next iteration.
      </p>
    </div>
  );
}
