import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileDown, Mail, AlertTriangle, Building2, Calendar, Loader2, Sparkles, FlaskConical } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { jsPDF } from "jspdf";

const MUI_CATEGORIES = [
  "Accidental/Suspicious death",
  "Non-accidental/Non-suspicious death",
  "Attempted suicide",
  "Exploitation",
  "Failure to Report",
  "Law Enforcement Involvement",
  "Medical Emergency",
  "Misappropriation",
  "Missing Individual",
  "Neglect",
  "Peer-to-Peer Acts",
  "Physical Abuse",
  "Prohibited Sexual Relations",
  "Rights Code Violation",
  "Sexual Abuse",
  "Significant Injury",
  "Unapproved Behavioral Support",
  "Unanticipated Hospitalization",
  "Verbal Abuse (now Emotional Abuse)",
] as const;

interface Board {
  id: string;
  board_name: string;
  county: string;
  submit_email: string;
  phone: string | null;
  address: string | null;
  accent_color: string | null;
  instructions: string | null;
  due_date_text: string | null;
}

interface Incident {
  id: string;
  category: string;
  occurred_at: string;
  individual_name: string | null;
}

interface FlaggedIndividual {
  name: string;
  total: number;
  categoriesIn6mo: number;
  categoriesIn12mo: number;
  categories: string[];
}

export default function CountyBoardAnnualReportPage() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [boardId, setBoardId] = useState<string>("");
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [agencyName, setAgencyName] = useState("");
  const [completedBy, setCompletedBy] = useState("");
  const [trendsExplanation, setTrendsExplanation] = useState("");
  const [agencyTrends, setAgencyTrends] = useState("");
  const [agencyActionPlans, setAgencyActionPlans] = useState("");
  const [priorYearTrends, setPriorYearTrends] = useState("");
  const [priorYearEffectiveness, setPriorYearEffectiveness] = useState("");

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [realIncidents, setRealIncidents] = useState<Incident[]>([]);

  function buildDemoIncidents(yr: number): Incident[] {
    const mk = (id: string, category: string, month: number, day: number, year: number, name: string | null): Incident => ({
      id, category, occurred_at: new Date(year, month, day).toISOString(), individual_name: name,
    });
    return [
      // Current year — Jane Doe gets flagged (6 in 6 months)
      mk("d1", "Medical Emergency", 0, 12, yr, "Jane Doe"),
      mk("d2", "Significant Injury", 1, 4, yr, "Jane Doe"),
      mk("d3", "Unanticipated Hospitalization", 2, 18, yr, "Jane Doe"),
      mk("d4", "Medical Emergency", 3, 22, yr, "Jane Doe"),
      mk("d5", "Significant Injury", 4, 9, yr, "Jane Doe"),
      mk("d6", "Neglect", 5, 1, yr, "Jane Doe"),
      mk("d7", "Peer-to-Peer Acts", 6, 15, yr, "Marcus Allen"),
      mk("d8", "Verbal Abuse (now Emotional Abuse)", 7, 3, yr, "Marcus Allen"),
      mk("d9", "Missing Individual", 8, 20, yr, "Tasha Reed"),
      mk("d10", "Medication Error" as any, 9, 5, yr, "Tasha Reed"),
      mk("d11", "Law Enforcement Involvement", 10, 11, yr, "Marcus Allen"),
      mk("d12", "Rights Code Violation", 11, 2, yr, null),
      // Prior year
      mk("d13", "Medical Emergency", 2, 8, yr - 1, "Jane Doe"),
      mk("d14", "Significant Injury", 5, 14, yr - 1, "Tasha Reed"),
      mk("d15", "Neglect", 8, 22, yr - 1, "Marcus Allen"),
      mk("d16", "Unanticipated Hospitalization", 10, 30, yr - 1, "Jane Doe"),
      mk("d17", "Peer-to-Peer Acts", 1, 17, yr - 1, "Marcus Allen"),
      // Y-2
      mk("d18", "Medical Emergency", 4, 5, yr - 2, "Jane Doe"),
      mk("d19", "Significant Injury", 7, 19, yr - 2, "Tasha Reed"),
    ];
  }

  function handleDemoToggle(on: boolean) {
    setDemoMode(on);
    if (on) {
      setRealIncidents(incidents);
      setIncidents(buildDemoIncidents(year));
      if (!agencyName) setAgencyName("Sunrise Community Supports LLC");
      if (!completedBy) setCompletedBy("Alex Morgan, Compliance Director");
      setTrendsExplanation(
        `Medical Emergencies rose ~30% in ${year} compared to ${year - 1}, primarily concentrated in one residence (Maple House) where two individuals account for the majority of incidents. Significant Injuries declined year-over-year due to a fall-prevention initiative launched in Q2.`,
      );
      setAgencyTrends(
        `Maple House (3-bed waiver home) accounts for 58% of ${year} incidents. Day program incidents are concentrated in the Adult Day Services site on Tuesdays/Thursdays. No measurable patterns by region.`,
      );
      setAgencyActionPlans(
        `1) Added a second DSP to Maple House evening shift. 2) Implemented weekly nurse rounding for two flagged individuals. 3) Refreshed fall-prevention and seizure-protocol training agency-wide. 4) Standing biweekly MUI review with QIDP, Nurse, and Owner.`,
      );
      setPriorYearTrends(
        `In ${year - 1}, Significant Injuries clustered around bathroom transfers; Medical Emergencies were spread evenly across sites.`,
      );
      setPriorYearEffectiveness(
        `Yes — the ${year - 1} transfer-training rollout reduced bathroom-related Significant Injuries by ~40%. Medical Emergency reduction was partial; the new ${year} nurse-rounding plan targets the remaining gap.`,
      );
    } else {
      setIncidents(realIncidents);
    }
  }


  async function runAiAssist() {
    if (!agencyName.trim()) {
      toast.error("Enter your agency name first so AI can personalize the narrative.");
      return;
    }
    setAiLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("annual-form-ai-assist", {
        body: {
          form_key: "mui_annual",
          year,
          agency_name: agencyName,
          county_name: board?.board_name || "the county DD board",
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const f = data?.fields || {};
      if (f.trendsExplanation) setTrendsExplanation(f.trendsExplanation);
      if (f.agencyTrends) setAgencyTrends(f.agencyTrends);
      if (f.agencyActionPlans) setAgencyActionPlans(f.agencyActionPlans);
      if (f.priorYearTrends) setPriorYearTrends(f.priorYearTrends);
      if (f.priorYearEffectiveness) setPriorYearEffectiveness(f.priorYearEffectiveness);
      toast.success("AI drafted all 5 narrative sections — review and edit before submitting.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "AI Assist failed");
    } finally {
      setAiLoading(false);
    }
  }

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      const [b, i] = await Promise.all([
        supabase.from("county_board_templates").select("*").eq("is_active", true).order("board_name"),
        user ? supabase.from("mui_incidents").select("id, category, occurred_at, individual_name").eq("user_id", user.id) : Promise.resolve({ data: [] as Incident[] }),
      ]);
      setBoards((b.data as Board[]) || []);
      if (b.data && b.data.length && !boardId) setBoardId(b.data[0].id);
      setIncidents((i.data as Incident[]) || []);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const board = boards.find((x) => x.id === boardId);

  // Counts per category per year (Y, Y-1, Y-2)
  const years = [year, year - 1, year - 2];
  const countsByCategory = useMemo(() => {
    const m: Record<string, Record<number, number>> = {};
    MUI_CATEGORIES.forEach((c) => {
      m[c] = { [years[0]]: 0, [years[1]]: 0, [years[2]]: 0 };
    });
    incidents.forEach((inc) => {
      const y = new Date(inc.occurred_at).getFullYear();
      if (!years.includes(y)) return;
      if (!m[inc.category]) m[inc.category] = { [years[0]]: 0, [years[1]]: 0, [years[2]]: 0 };
      m[inc.category][y] = (m[inc.category][y] || 0) + 1;
    });
    return m;
  }, [incidents, year]);

  const totalsByYear = useMemo(() => {
    const t: Record<number, number> = { [years[0]]: 0, [years[1]]: 0, [years[2]]: 0 };
    incidents.forEach((inc) => {
      const y = new Date(inc.occurred_at).getFullYear();
      if (years.includes(y)) t[y] = (t[y] || 0) + 1;
    });
    return t;
  }, [incidents, year]);

  // Auto-flag individuals: ≥5 in any rolling 6 months, OR ≥10 in 12 months (for selected year)
  const flagged = useMemo<FlaggedIndividual[]>(() => {
    const yearIncidents = incidents.filter((i) => {
      const d = new Date(i.occurred_at);
      return d.getFullYear() === year && i.individual_name;
    });
    const byPerson: Record<string, Incident[]> = {};
    yearIncidents.forEach((i) => {
      const name = (i.individual_name || "").trim();
      if (!name) return;
      (byPerson[name] ||= []).push(i);
    });
    const out: FlaggedIndividual[] = [];
    for (const [name, list] of Object.entries(byPerson)) {
      const total = list.length;
      // 6mo rolling max
      const sorted = [...list].sort((a, b) => +new Date(a.occurred_at) - +new Date(b.occurred_at));
      let max6 = 0;
      for (let i = 0; i < sorted.length; i++) {
        const start = new Date(sorted[i].occurred_at);
        const end = new Date(start);
        end.setMonth(end.getMonth() + 6);
        const count = sorted.filter((s) => {
          const d = new Date(s.occurred_at);
          return d >= start && d < end;
        }).length;
        if (count > max6) max6 = count;
      }
      if (max6 >= 5 || total >= 10) {
        out.push({
          name,
          total,
          categoriesIn6mo: max6,
          categoriesIn12mo: total,
          categories: [...new Set(list.map((l) => l.category))],
        });
      }
    }
    return out.sort((a, b) => b.total - a.total);
  }, [incidents, year]);

  function generatePdf() {
    if (!board) {
      toast.error("Select a county board first");
      return;
    }
    if (!agencyName.trim()) {
      toast.error("Enter your agency name");
      return;
    }
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 48;
    const accent = board.accent_color || "#003366";

    // Header band
    doc.setFillColor(accent);
    doc.rect(0, 0, pageW, 56, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(`${year} MUI ANNUAL REPORT`, margin, 28);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("For Agency Providers", margin, 44);
    doc.setFontSize(9);
    doc.text(board.board_name, pageW - margin, 28, { align: "right" });
    if (board.phone) doc.text(board.phone, pageW - margin, 44, { align: "right" });

    doc.setTextColor(0, 0, 0);
    let y = 84;
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(`Agency Provider Name: `, margin, y);
    doc.setFont("helvetica", "normal");
    doc.text(agencyName, margin + 140, y);

    y += 24;
    doc.setFont("helvetica", "bold");
    doc.text("Report Summary", margin, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    years.forEach((yr) => {
      doc.text(`Total MUI Categories in ${yr}:`, margin, y);
      doc.setFont("helvetica", "bold");
      doc.text(`${totalsByYear[yr] || 0}`, margin + 240, y);
      doc.setFont("helvetica", "normal");
      y += 14;
    });

    y += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Categories Broken Down by Type", margin, y);
    y += 16;

    // Table header
    const colWidths = [pageW - margin * 2 - 150, 50, 50, 50];
    const colX = [margin, margin + colWidths[0], margin + colWidths[0] + 50, margin + colWidths[0] + 100];
    doc.setFillColor(245, 247, 250);
    doc.rect(margin, y - 12, pageW - margin * 2, 18, "F");
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("MUI Category", colX[0] + 4, y);
    doc.text(`${years[0]}`, colX[1] + 25, y, { align: "center" });
    doc.text(`${years[1]}`, colX[2] + 25, y, { align: "center" });
    doc.text(`${years[2]}`, colX[3] + 25, y, { align: "center" });
    y += 10;
    doc.setFont("helvetica", "normal");

    MUI_CATEGORIES.forEach((cat) => {
      if (y > 740) {
        doc.addPage();
        y = margin;
      }
      doc.setDrawColor(230, 230, 230);
      doc.line(margin, y + 2, pageW - margin, y + 2);
      y += 12;
      doc.text(cat, colX[0] + 4, y);
      doc.text(`${countsByCategory[cat]?.[years[0]] || 0}`, colX[1] + 25, y, { align: "center" });
      doc.text(`${countsByCategory[cat]?.[years[1]] || 0}`, colX[2] + 25, y, { align: "center" });
      doc.text(`${countsByCategory[cat]?.[years[2]] || 0}`, colX[3] + 25, y, { align: "center" });
      y += 4;
    });

    // Narrative sections
    const writeSection = (title: string, body: string) => {
      if (y > 680) {
        doc.addPage();
        y = margin;
      }
      y += 16;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(title, margin, y);
      y += 14;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const lines = doc.splitTextToSize(body || "—", pageW - margin * 2);
      doc.text(lines, margin, y);
      y += lines.length * 12;
    };

    writeSection("Explanation of significant increases/decreases or high-incident categories", trendsExplanation);
    writeSection(`${year} agency-wide trends or patterns (by residence, region, or program)`, agencyTrends);
    writeSection(`${year} action plans & preventative measures`, agencyActionPlans);
    writeSection(`${year - 1} agency-wide trends/patterns`, priorYearTrends);
    writeSection(`Were the ${year - 1} action plans effective?`, priorYearEffectiveness);

    // Flagged individuals
    if (y > 600) {
      doc.addPage();
      y = margin;
    }
    y += 20;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Individuals with ≥5 MUI Categories / 6 months OR ≥10 / 12 months", margin, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    if (flagged.length === 0) {
      doc.text("None identified for this reporting period.", margin, y);
      y += 14;
    } else {
      flagged.forEach((f) => {
        if (y > 720) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", "bold");
        doc.text(`${f.name}`, margin, y);
        doc.setFont("helvetica", "normal");
        doc.text(`Total: ${f.total} | Max in 6mo: ${f.categoriesIn6mo}`, pageW - margin, y, { align: "right" });
        y += 12;
        const cats = doc.splitTextToSize(`Categories: ${f.categories.join(", ")}`, pageW - margin * 2);
        doc.text(cats, margin, y);
        y += cats.length * 12 + 6;
      });
    }

    // Footer / signoff
    if (y > 680) {
      doc.addPage();
      y = margin;
    }
    y += 20;
    doc.setFont("helvetica", "bold");
    doc.text(`Completed by: `, margin, y);
    doc.setFont("helvetica", "normal");
    doc.text(completedBy || "—", margin + 90, y);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, pageW - margin, y, { align: "right" });

    // Submission instructions
    y += 24;
    doc.setFillColor(245, 247, 250);
    doc.rect(margin, y - 12, pageW - margin * 2, 40, "F");
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    const instr = doc.splitTextToSize(board.instructions || `Email completed form to ${board.submit_email}`, pageW - margin * 2 - 12);
    doc.text(instr, margin + 6, y);

    const filename = `MUI-Annual-Report-${year}-${agencyName.replace(/[^a-z0-9]+/gi, "-")}.pdf`;
    doc.save(filename);
    toast.success("PDF downloaded");
    return filename;
  }

  function emailReport() {
    if (!board) return;
    const filename = generatePdf();
    const subject = encodeURIComponent(`${year} MUI Annual Report — ${agencyName}`);
    const body = encodeURIComponent(
      `Hello ${board.board_name},\n\nPlease find attached our ${year} MUI Annual Report.\n\n` +
        `Agency: ${agencyName}\nCompleted by: ${completedBy}\nDate: ${new Date().toLocaleDateString()}\n\n` +
        `(PDF "${filename}" was just downloaded — please attach it to this email before sending.)\n\nThank you.`
    );
    window.location.href = `mailto:${board.submit_email}?subject=${subject}&body=${body}`;
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
            <Building2 className="h-7 w-7 text-primary" />
            County Board Annual Reports
          </h1>
          <p className="text-muted-foreground mt-1">
            Generate the MUI Annual Report required by your county DD board — auto-populated from your incident data.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="default"
            onClick={runAiAssist}
            disabled={aiLoading}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white"
          >
            {aiLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
            AI Assist — Draft Narratives
          </Button>
          <Button variant="outline" onClick={generatePdf}>
            <FileDown className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
          <Button onClick={emailReport}>
            <Mail className="h-4 w-4 mr-2" />
            Email to Board
          </Button>
        </div>
      </div>

      <div className="p-3 rounded-lg border bg-muted/30 border-border flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <FlaskConical className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          <span className="text-sm text-foreground truncate">
            {demoMode
              ? "Demo mode ON — sample incidents, flagged individuals, and narratives loaded. Toggle off to use your real data."
              : "Enable demo mode to preview the report with sample MUI incidents and pre-filled narratives."}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs text-muted-foreground">Demo</span>
          <Switch checked={demoMode} onCheckedChange={handleDemoToggle} className="data-[state=checked]:bg-gold" />
        </div>
      </div>


      <Card>
        <CardHeader>
          <CardTitle className="text-base">Report Settings</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-4">
          <div>
            <Label>County DD Board</Label>
            <Select value={boardId} onValueChange={setBoardId}>
              <SelectTrigger><SelectValue placeholder="Select board" /></SelectTrigger>
              <SelectContent>
                {boards.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.board_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {board?.due_date_text && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <Calendar className="h-3 w-3" />{board.due_date_text}
              </p>
            )}
          </div>
          <div>
            <Label>Reporting Year</Label>
            <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {[0, 1, 2].map((offset) => {
                  const y = new Date().getFullYear() - offset;
                  return <SelectItem key={y} value={String(y)}>{y}</SelectItem>;
                })}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Agency Provider Name</Label>
            <Input value={agencyName} onChange={(e) => setAgencyName(e.target.value)} placeholder="Your agency name" />
          </div>
          <div className="md:col-span-3">
            <Label>Completed by</Label>
            <Input value={completedBy} onChange={(e) => setCompletedBy(e.target.value)} placeholder="Full name & title" />
          </div>
        </CardContent>
      </Card>

      {/* Summary table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">MUI Counts by Category</CardTitle>
          <CardDescription>
            Auto-aggregated from your {incidents.length} logged incidents. Years {years.join(" / ")}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {years.map((yr) => (
              <div key={yr} className="rounded-lg border border-border bg-muted/30 p-3 text-center">
                <p className="text-xs text-muted-foreground">{yr} Total</p>
                <p className="text-2xl font-bold text-primary">{totalsByYear[yr] || 0}</p>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>MUI Category</TableHead>
                  <TableHead className="text-center">{years[0]}</TableHead>
                  <TableHead className="text-center">{years[1]}</TableHead>
                  <TableHead className="text-center">{years[2]}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MUI_CATEGORIES.map((cat) => (
                  <TableRow key={cat}>
                    <TableCell className="text-sm">{cat}</TableCell>
                    <TableCell className="text-center font-medium">{countsByCategory[cat]?.[years[0]] || 0}</TableCell>
                    <TableCell className="text-center text-muted-foreground">{countsByCategory[cat]?.[years[1]] || 0}</TableCell>
                    <TableCell className="text-center text-muted-foreground">{countsByCategory[cat]?.[years[2]] || 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Flagged individuals */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Flagged Individuals
          </CardTitle>
          <CardDescription>
            Auto-flagged: ≥5 MUI categories in any 6-month window, OR ≥10 in 12 months for {year}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {flagged.length === 0 ? (
            <p className="text-sm text-muted-foreground">None identified for {year}.</p>
          ) : (
            <div className="space-y-2">
              {flagged.map((f) => (
                <div key={f.name} className="flex items-start justify-between p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                  <div>
                    <p className="font-medium">{f.name}</p>
                    <p className="text-xs text-muted-foreground">{f.categories.join(" • ")}</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline">{f.categoriesIn6mo} / 6mo</Badge>
                    <Badge variant="outline">{f.total} / 12mo</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Narrative sections */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-base">Narrative Sections</CardTitle>
              <CardDescription>Required free-text fields on the official form.</CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={runAiAssist} disabled={aiLoading}>
              {aiLoading ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 mr-1.5 text-violet-600" />}
              AI Assist
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Explain significant increases/decreases or high-incident categories</Label>
            <Textarea rows={3} value={trendsExplanation} onChange={(e) => setTrendsExplanation(e.target.value)} />
          </div>
          <div>
            <Label>{year} agency-wide trends or patterns (by residence, region, program)</Label>
            <Textarea rows={3} value={agencyTrends} onChange={(e) => setAgencyTrends(e.target.value)} />
          </div>
          <div>
            <Label>{year} action plans & preventative measures</Label>
            <Textarea rows={3} value={agencyActionPlans} onChange={(e) => setAgencyActionPlans(e.target.value)} />
          </div>
          <div>
            <Label>{year - 1} agency-wide trends/patterns (if any)</Label>
            <Textarea rows={3} value={priorYearTrends} onChange={(e) => setPriorYearTrends(e.target.value)} />
          </div>
          <div>
            <Label>Were the {year - 1} action plans effective?</Label>
            <Textarea rows={3} value={priorYearEffectiveness} onChange={(e) => setPriorYearEffectiveness(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {board && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4 text-sm">
            <p className="font-medium mb-1">Submission</p>
            <p className="text-muted-foreground">{board.instructions}</p>
            <p className="mt-2"><span className="text-muted-foreground">Submit to: </span><span className="font-medium">{board.submit_email}</span></p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
