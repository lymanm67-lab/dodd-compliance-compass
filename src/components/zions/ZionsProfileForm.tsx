import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Save, UserCog, CheckCircle2, Lock, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import type { AgencyEmployee } from "@/hooks/useAgencyEmployees";

const LS_KEY = "zions_employee_profile_v1";

const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required").max(80),
  title: z.string().trim().min(1, "Title is required").max(60),
  email: z.string().trim().email("Invalid email").max(120).or(z.literal("")),
  phone: z.string().trim().max(20),
  shift: z.string().min(1, "Shift is required"),
  hire_date: z.string().max(10),
  emergency_contact: z.string().trim().max(80),
  emergency_phone: z.string().trim().max(20),
  cpr_expires: z.string().max(10),
  dodd_training_complete: z.boolean(),
  tb_current: z.boolean(),
});

type Profile = z.infer<typeof profileSchema>;

const blank: Profile = {
  full_name: "", title: "Direct Support Professional", email: "", phone: "",
  shift: "day", hire_date: "", emergency_contact: "", emergency_phone: "",
  cpr_expires: "", dodd_training_complete: false, tb_current: false,
};

const demoProfile: Profile = {
  full_name: "Jamie Davis",
  title: "Direct Support Professional",
  email: "jamie.davis@example.com",
  phone: "(614) 555-0142",
  shift: "day",
  hire_date: "2024-03-15",
  emergency_contact: "Pat Davis (spouse)",
  emergency_phone: "(614) 555-0188",
  cpr_expires: "2026-09-30",
  dodd_training_complete: true,
  tb_current: true,
};

export function ZionsProfileForm({
  demo = false,
  employee = null,
  onContinue,
}: { demo?: boolean; employee?: AgencyEmployee | null; onContinue?: () => void }) {
  // Build prefill from active employee whenever available
  const employeePrefill = (e: AgencyEmployee | null): Partial<Profile> => e ? {
    full_name: `${e.first_name} ${e.last_name}`.trim(),
    title: e.position || "Direct Support Professional",
    email: e.email ?? "",
    phone: e.phone ?? "",
    hire_date: e.hire_date ?? "",
  } : {};

  const [form, setForm] = useState<Profile>(() => {
    if (employee) return { ...blank, ...demoProfile, ...employeePrefill(employee) } as Profile;
    if (demo) return demoProfile;
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return { ...blank, ...JSON.parse(raw) };
    } catch {}
    return blank;
  });
  const [saved, setSaved] = useState(false);

  // Re-apply identity prefill when the selected employee changes
  useEffect(() => {
    if (!employee) return;
    setForm(f => ({ ...f, ...employeePrefill(employee) } as Profile));
    setSaved(false);
  }, [employee?.id]);

  useEffect(() => { setSaved(false); }, [form]);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setForm(f => ({ ...f, [k]: v }));

  const save = () => {
    const result = profileSchema.safeParse(form);
    if (!result.success) {
      toast.error(result.error.issues[0]?.message ?? "Please fix the form");
      return;
    }
    if (!demo) {
      try { localStorage.setItem(LS_KEY, JSON.stringify(result.data)); } catch {}
    }
    setSaved(true);
    toast.success(demo ? "Profile saved (demo mode)" : "Profile saved");
  };

  const identityLocked = !!employee;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-semibold tracking-tight flex items-center gap-2 text-base text-slate-900"><UserCog className="h-5 w-5 text-indigo-600" /> Caregiver Profile</CardTitle>
        {saved && <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100"><CheckCircle2 className="h-3 w-3 mr-1" />Saved</Badge>}
      </CardHeader>
      <CardContent className="space-y-4">
        {identityLocked && (
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 px-3 py-2 flex items-center justify-between gap-2 text-xs text-indigo-900">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              Identity fields are synced from <strong>Employee Records</strong>.
            </span>
            <Link to="/employee-records" className="inline-flex items-center gap-1 text-indigo-700 hover:text-indigo-900 font-medium">
              Edit in Employee Records <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div><Label>Full Name</Label><Input maxLength={80} value={form.full_name} onChange={e => set("full_name", e.target.value)} placeholder="First Last" readOnly={identityLocked} className={`text-slate-900 ${identityLocked ? "bg-slate-50" : ""}`} /></div>
          <div><Label>Title / Role</Label>
            <Select value={form.title} onValueChange={v => set("title", v)} disabled={identityLocked}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Direct Support Professional">Direct Support Professional</SelectItem>
                <SelectItem value="HPC Caregiver">HPC Caregiver</SelectItem>
                <SelectItem value="Transportation Driver">Transportation Driver</SelectItem>
                <SelectItem value="QIDP">QIDP</SelectItem>
                <SelectItem value="Shift Lead">Shift Lead</SelectItem>
                <SelectItem value="Administrator">Administrator</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label>Email</Label><Input type="email" maxLength={120} value={form.email} onChange={e => set("email", e.target.value)} readOnly={identityLocked} className={`text-slate-900 ${identityLocked ? "bg-slate-50" : ""}`} /></div>
          <div><Label>Phone</Label><Input type="tel" maxLength={20} value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="(614) 555-0000" readOnly={identityLocked} className={`text-slate-900 ${identityLocked ? "bg-slate-50" : ""}`} /></div>
          <div><Label>Assigned Shift</Label>
            <Select value={form.shift} onValueChange={v => set("shift", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Day (7a–3p)</SelectItem>
                <SelectItem value="evening">Evening (3p–11p)</SelectItem>
                <SelectItem value="overnight">Overnight (11p–7a)</SelectItem>
                <SelectItem value="weekend">Weekend</SelectItem>
                <SelectItem value="prn">PRN / On-call</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label>Hire Date</Label><Input type="date" value={form.hire_date} onChange={e => set("hire_date", e.target.value)} /></div>
          <div><Label>Emergency Contact</Label><Input maxLength={80} value={form.emergency_contact} onChange={e => set("emergency_contact", e.target.value)} placeholder="Name (relationship)" /></div>
          <div><Label>Emergency Phone</Label><Input type="tel" maxLength={20} value={form.emergency_phone} onChange={e => set("emergency_phone", e.target.value)} /></div>
        </div>

        <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-4 space-y-3">
          <p className="text-sm font-semibold text-indigo-900">Training & Compliance</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><Label>CPR / First Aid Expires</Label><Input type="date" value={form.cpr_expires} onChange={e => set("cpr_expires", e.target.value)} /></div>
            <div className="flex flex-col gap-2 pt-2 md:pt-6">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.dodd_training_complete} onChange={e => set("dodd_training_complete", e.target.checked)} />
                DODD Initial Training complete
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.tb_current} onChange={e => set("tb_current", e.target.checked)} />
                TB screening current
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={save} className="bg-indigo-600 hover:bg-indigo-700 text-white"><Save className="h-4 w-4 mr-2" />Save Profile</Button>
          {onContinue && <Button variant="outline" onClick={onContinue}>Continue → Schedule</Button>}
        </div>
      </CardContent>
    </Card>
  );
}
