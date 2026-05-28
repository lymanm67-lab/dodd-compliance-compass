import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Save, Trash2, Plus, CheckCircle2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useMUIIncidents } from "@/hooks/useMUIIncidents";
import { useAuth } from "@/hooks/useAuth";
import { applyDefaults, getFormDefaults, saveFormDefaults } from "@/lib/zions/formDefaults";

const INCIDENT_STICKY = ["reporter_name", "individual_name", "location"] as const;


const LS_KEY = "zions_incident_reports_v1";

const INCIDENT_TYPES = [
  { value: "abuse_physical", label: "Physical Abuse (alleged)", classification: "MUI" },
  { value: "abuse_sexual", label: "Sexual Abuse (alleged)", classification: "MUI" },
  { value: "abuse_verbal", label: "Verbal Abuse (alleged)", classification: "MUI" },
  { value: "neglect", label: "Neglect", classification: "MUI" },
  { value: "exploitation", label: "Exploitation / Misappropriation", classification: "MUI" },
  { value: "death", label: "Death", classification: "MUI" },
  { value: "med_error_harm", label: "Medication Error w/ Harm", classification: "MUI" },
  { value: "missing", label: "Missing Individual (>1 hr or unsafe)", classification: "MUI" },
  { value: "hospitalization", label: "Unexpected Hospitalization", classification: "MUI" },
  { value: "law_enforcement", label: "Law Enforcement Involvement", classification: "MUI" },
  { value: "peer_to_peer", label: "Peer-to-Peer Act (no injury)", classification: "UI" },
  { value: "med_error_noharm", label: "Medication Error w/o Harm", classification: "UI" },
  { value: "injury_minor", label: "Minor Injury / First Aid", classification: "UI" },
  { value: "property_damage", label: "Property Damage", classification: "UI" },
  { value: "behavior", label: "Significant Behavior Event", classification: "UI" },
  { value: "other", label: "Other Unusual Incident", classification: "UI" },
] as const;

const schema = z.object({
  individual_name: z.string().trim().min(1, "Individual name is required").max(80),
  incident_date: z.string().min(1, "Date is required"),
  incident_time: z.string().min(1, "Time is required"),
  location: z.string().trim().min(1, "Location is required").max(120),
  incident_type: z.string().min(1, "Type is required"),
  description: z.string().trim().min(10, "Describe what happened (min 10 chars)").max(2000),
  immediate_action: z.string().trim().min(1, "Required").max(1000),
  injuries: z.string().trim().max(500),
  witnesses: z.string().trim().max(300),
  notified_qidp: z.boolean(),
  notified_guardian: z.boolean(),
  notified_911: z.boolean(),
  reporter_name: z.string().trim().min(1, "Reporter required").max(80),
});

type Incident = z.infer<typeof schema> & { id: string; submitted_at: string; classification: "MUI" | "UI" };

const blank = (): z.infer<typeof schema> => ({
  individual_name: "",
  incident_date: new Date().toISOString().slice(0, 10),
  incident_time: new Date().toTimeString().slice(0, 5),
  location: "",
  incident_type: "",
  description: "",
  immediate_action: "",
  injuries: "",
  witnesses: "",
  notified_qidp: false,
  notified_guardian: false,
  notified_911: false,
  reporter_name: "",
});

const demoReports = (): Incident[] => [
  {
    id: crypto.randomUUID(),
    submitted_at: new Date(Date.now() - 86400000).toISOString(),
    classification: "UI",
    individual_name: "J. Doe",
    incident_date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
    incident_time: "14:20",
    location: "123 Main St — kitchen",
    incident_type: "med_error_noharm",
    description: "PM Metformin given 45 minutes late due to delayed pharmacy delivery. Individual had no adverse reaction; vitals stable.",
    immediate_action: "Notified prescriber, documented in MAR, monitored vitals q15 for 1 hour.",
    injuries: "None",
    witnesses: "Staff: M. Rivera",
    notified_qidp: true,
    notified_guardian: true,
    notified_911: false,
    reporter_name: "Jamie Davis, DSP",
  },
];

export function ZionsIncidentForm({
  demo = false,
  onContinue,
}: { demo?: boolean; onContinue?: () => void }) {
  const { user } = useAuth();
  const { create: createMUI } = useMUIIncidents();
  const [reports, setReports] = useState<Incident[]>(() => {
    if (demo) return demoReports();
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  const [form, setForm] = useState(() => demo ? blank() : applyDefaults(blank(), getFormDefaults(undefined, "incident")));
  const [showForm, setShowForm] = useState(reports.length === 0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (demo) return;
    try { localStorage.setItem(LS_KEY, JSON.stringify(reports)); } catch {}
  }, [reports, demo]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm(f => ({ ...f, [k]: v }));

  const classificationOf = (type: string): "MUI" | "UI" =>
    (INCIDENT_TYPES.find(t => t.value === type)?.classification as "MUI" | "UI") ?? "UI";

  const submit = async () => {
    const result = schema.safeParse(form);
    if (!result.success) {
      toast.error(result.error.issues[0]?.message ?? "Please complete the form");
      return;
    }
    const classification = classificationOf(result.data.incident_type);
    const typeLabel = INCIDENT_TYPES.find(t => t.value === result.data.incident_type)?.label ?? result.data.incident_type;
    const newReport: Incident = {
      ...result.data,
      id: crypto.randomUUID(),
      submitted_at: new Date().toISOString(),
      classification,
    };

    // Always update local list (instant UI)
    setReports(r => [newReport, ...r]);

    // Sync to database + MUI Reporting page (skip in demo)
    if (!demo) {
      if (!user) {
        toast.warning("Saved locally — sign in to sync to MUI Reporting");
      } else {
        setSubmitting(true);
        const occurred_at = new Date(`${result.data.incident_date}T${result.data.incident_time}:00`).toISOString();
        const severity =
          classification === "MUI" && /death|abuse_sexual|abuse_physical/.test(result.data.incident_type) ? "critical" :
          classification === "MUI" ? "high" :
          /med_error|behavior/.test(result.data.incident_type) ? "medium" : "low";
        const notifications = [
          result.data.notified_qidp && "QIDP notified",
          result.data.notified_guardian && "Guardian/family notified",
          result.data.notified_911 && "911/law enforcement called",
        ].filter(Boolean).join(" · ");
        await createMUI({
          category: typeLabel,
          severity,
          status: "reported",
          occurred_at,
          reported_at: new Date().toISOString(),
          individual_name: result.data.individual_name,
          location: result.data.location,
          description: result.data.description,
          action_taken: [result.data.immediate_action, notifications && `Notifications: ${notifications}`, result.data.witnesses && `Witnesses: ${result.data.witnesses}`, result.data.injuries && `Injuries: ${result.data.injuries}`, `Reporter: ${result.data.reporter_name}`].filter(Boolean).join("\n\n"),
          reported_to_board: classification === "MUI",
        });
        setSubmitting(false);
      }
    }

    if (!demo) saveFormDefaults(user?.id, "incident", result.data, INCIDENT_STICKY as any);
    setForm(demo ? blank() : applyDefaults(blank(), getFormDefaults(undefined, "incident")));
    setShowForm(false);

    toast.success(
      classification === "MUI"
        ? "MUI filed — synced to MUI Reporting (24-hr DODD notification queued)"
        : "UI logged — synced to MUI Reporting (weekly summary)"
    );
  };

  const remove = (id: string) => setReports(r => r.filter(x => x.id !== id));

  const currentClass = form.incident_type ? classificationOf(form.incident_type) : null;

  return (
    <div className="space-y-4">
      <Card className="border-rose-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="font-semibold tracking-tight flex items-center gap-2 text-base text-slate-100">
            <AlertTriangle className="h-5 w-5 text-rose-500" />
            Incident Reports {reports.length > 0 && <Badge variant="secondary">{reports.length}</Badge>}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" asChild>
              <Link to="/mui-reporting" target="_blank">
                <ExternalLink className="h-4 w-4 mr-1" /> MUI Reporting
              </Link>
            </Button>
            {!showForm && (
              <Button size="sm" onClick={() => setShowForm(true)} className="bg-rose-600 hover:bg-rose-700">
                <Plus className="h-4 w-4 mr-1" /> New Report
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {reports.length === 0 && !showForm && (
            <p className="text-sm text-slate-500 italic">No incidents reported.</p>
          )}
          {reports.map(r => {
            const typeLabel = INCIDENT_TYPES.find(t => t.value === r.incident_type)?.label ?? r.incident_type;
            return (
              <div key={r.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={r.classification === "MUI" ? "bg-rose-600" : "bg-amber-500"}>
                        {r.classification}
                      </Badge>
                      <span className="text-sm font-medium">{typeLabel}</span>
                      <span className="text-xs text-slate-200">· {r.individual_name}</span>
                    </div>
                    <p className="text-xs mt-1 text-slate-200">
                      {r.incident_date} {r.incident_time} · {r.location}
                    </p>
                    <p className="text-sm text-slate-700 mt-1.5 line-clamp-2">{r.description}</p>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-rose-600" onClick={() => remove(r.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {showForm && (
        <Card className="border-rose-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">File New Incident Report</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Individual</Label>
                <Input value={form.individual_name} onChange={e => set("individual_name", e.target.value)} placeholder="Initials or full name" />
              </div>
              <div>
                <Label>Incident Type</Label>
                <Select value={form.incident_type} onValueChange={v => set("incident_type", v)}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {INCIDENT_TYPES.map(t => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label} <span className="text-xs text-slate-400 ml-1">({t.classification})</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {currentClass && (
                  <p className={`text-xs mt-1 font-medium ${currentClass === "MUI" ? "text-rose-600" : "text-amber-600"}`}>
                    Auto-classified: <b>{currentClass}</b> · {currentClass === "MUI" ? "24-hr DODD notification required" : "Weekly UI summary"}
                  </p>
                )}
              </div>
              <div>
                <Label>Date</Label>
                <Input type="date" value={form.incident_date} onChange={e => set("incident_date", e.target.value)} />
              </div>
              <div>
                <Label>Time</Label>
                <Input type="time" value={form.incident_time} onChange={e => set("incident_time", e.target.value)} />
              </div>
              <div className="md:col-span-2">
                <Label>Location</Label>
                <Input value={form.location} onChange={e => set("location", e.target.value)} placeholder="Address, room, or context" />
              </div>
            </div>

            <div>
              <Label>What happened? (factual, no opinions)</Label>
              <Textarea rows={4} value={form.description} onChange={e => set("description", e.target.value)} placeholder="Describe the incident in objective terms." />
            </div>
            <div>
              <Label>Immediate Action Taken</Label>
              <Textarea rows={2} value={form.immediate_action} onChange={e => set("immediate_action", e.target.value)} placeholder="First aid, notifications, environmental changes…" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Injuries / Medical</Label>
                <Input value={form.injuries} onChange={e => set("injuries", e.target.value)} placeholder="None / describe" />
              </div>
              <div>
                <Label>Witnesses</Label>
                <Input value={form.witnesses} onChange={e => set("witnesses", e.target.value)} placeholder="Names & roles" />
              </div>
            </div>

            <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-3 space-y-2">
              <p className="text-xs font-semibold text-rose-900">Notifications Made</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.notified_qidp} onChange={e => set("notified_qidp", e.target.checked)} />
                  QIDP notified
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.notified_guardian} onChange={e => set("notified_guardian", e.target.checked)} />
                  Guardian / family notified
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.notified_911} onChange={e => set("notified_911", e.target.checked)} />
                  911 / law enforcement called
                </label>
              </div>
            </div>

            <div>
              <Label>Reporter Name & Title</Label>
              <Input value={form.reporter_name} onChange={e => set("reporter_name", e.target.value)} placeholder="Jane Doe, DSP" />
            </div>

            <div className="flex gap-2">
              <Button onClick={submit} disabled={submitting} className="bg-rose-600 hover:bg-rose-700 text-white">
                <Save className="h-4 w-4 mr-2" /> {submitting ? "Submitting…" : "Submit Report"}
              </Button>
              <Button variant="outline" onClick={() => { setForm(blank()); setShowForm(false); }}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {onContinue && reports.length > 0 && !showForm && (
        <div className="flex justify-end">
          <Button variant="outline" onClick={onContinue}>
            <CheckCircle2 className="h-4 w-4 mr-2" /> Continue → Forms & Sign-offs
          </Button>
        </div>
      )}
    </div>
  );
}

export default ZionsIncidentForm;
