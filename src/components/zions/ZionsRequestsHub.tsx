import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  CalendarOff, Repeat, FileUp, Megaphone, AlertTriangle, Car,
  Plus, Check, Clock, ArrowRight, Send, Inbox, X, FileText,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

type Props = { demo?: boolean; onContinue?: () => void; onJumpToIncident?: () => void; onJumpToMileage?: () => void };

const PTO_DEMO = [
  { id: "p1", type: "vacation", start: "2026-06-10", end: "2026-06-14", hours: 40, status: "approved" as const, reason: "Family trip" },
  { id: "p2", type: "sick",     start: "2026-05-22", end: "2026-05-22", hours: 8,  status: "pending"  as const, reason: "Doctor appointment" },
];

const OPEN_SHIFTS = [
  { id: "s1", client: "M. Johnson",  date: "Sat 5/30", time: "8:00a – 4:00p", service: "HPC",  miles: "3.2 mi", premium: "+$1.50/hr" },
  { id: "s2", client: "R. Alvarez",  date: "Sun 5/31", time: "12:00p – 6:00p", service: "Homemaker", miles: "5.1 mi", premium: null },
  { id: "s3", client: "T. Williams", date: "Mon 6/1",  time: "9:00a – 1:00p", service: "NMT",   miles: "7.8 mi", premium: "+$2.00/hr" },
];

const MY_SHIFTS = [
  { id: "m1", client: "K. Brown",  date: "Wed 5/28", time: "10:00a – 2:00p" },
  { id: "m2", client: "L. Smith",  date: "Thu 5/29", time: "1:00p – 5:00p" },
];

const ANNOUNCEMENTS = [
  { id: "a1", title: "Severe weather closure — Friday", body: "Per Franklin County advisory, all non-essential visits Friday 5/30 are paused until 12pm. EVV calls will be honored. Stay safe.", from: "Zion (Owner)", date: "Today, 7:14a", priority: "urgent" as const, unread: true },
  { id: "a2", title: "Updated HIPAA training due 6/15", body: "New 30-min refresher posted in Forms & Sign-offs. Required for all DSPs and QA leads before payroll on 6/16.", from: "Zion (Owner)", date: "Yesterday", priority: "normal" as const, unread: true },
  { id: "a3", title: "Welcome our new hire, Maria L.", body: "Maria starts shadowing Monday. She'll pair with senior staff her first two weeks — please make her feel welcome.", from: "Zion (Owner)", date: "5/24", priority: "normal" as const, unread: false },
];

const DOCS_DEMO = [
  { id: "d1", name: "CPR — American Heart Assn", expires: "2027-03-15", status: "active" as const },
  { id: "d2", name: "Driver's License — OH", expires: "2026-08-02", status: "active" as const },
  { id: "d3", name: "TB Test", expires: "2026-06-10", status: "expiring" as const },
];

export function ZionsRequestsHub({ demo = true, onContinue, onJumpToIncident, onJumpToMileage }: Props) {
  const [tab, setTab] = useState("pto");

  return (
    <div className="space-y-4">
      {/* Quick-link tiles for already-existing steps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <QuickTile
          icon={AlertTriangle}
          color="rose"
          title="Incident / MUI Quick-Report"
          caption="Jump to the Incident Reporting step in this wizard."
          onClick={() => {
            if (onJumpToIncident) { onJumpToIncident(); toast.success("Opened Incident Reporting"); }
            else toast.info("Use the Incident step in the wizard above.");
          }}
        />
        <QuickTile
          icon={Car}
          color="sky"
          title="Mileage / Trip Log"
          caption="Jump to Log Visit › Mileage — feeds the AI Expense Tracker."
          onClick={() => {
            if (onJumpToMileage) { onJumpToMileage(); toast.success("Opened Log Visit › Mileage"); }
            else toast.info("Open Log Visit › Mileage tab to record trips.");
          }}
        />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full h-auto bg-white border border-slate-200">
          <TabsTrigger value="pto" className="flex-col py-3 gap-1 text-slate-700 data-[state=active]:bg-emerald-50 data-[state=active]:text-emerald-800">
            <CalendarOff className="h-5 w-5 text-emerald-600" />
            <span className="text-xs font-medium">Time Off</span>
          </TabsTrigger>
          <TabsTrigger value="swap" className="flex-col py-3 gap-1 text-slate-700 data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-800">
            <Repeat className="h-5 w-5 text-indigo-600" />
            <span className="text-xs font-medium">Shift Swap</span>
          </TabsTrigger>
          <TabsTrigger value="docs" className="flex-col py-3 gap-1 text-slate-700 data-[state=active]:bg-amber-50 data-[state=active]:text-amber-800">
            <FileUp className="h-5 w-5 text-amber-600" />
            <span className="text-xs font-medium">Documents</span>
          </TabsTrigger>
          <TabsTrigger value="inbox" className="flex-col py-3 gap-1 text-slate-700 data-[state=active]:bg-violet-50 data-[state=active]:text-violet-800">
            <Megaphone className="h-5 w-5 text-violet-600" />
            <span className="text-xs font-medium">Inbox</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pto" className="mt-4"><PTOTab demo={demo} /></TabsContent>
        <TabsContent value="swap" className="mt-4"><SwapTab demo={demo} /></TabsContent>
        <TabsContent value="docs" className="mt-4"><DocsTab demo={demo} /></TabsContent>
        <TabsContent value="inbox" className="mt-4"><InboxTab demo={demo} /></TabsContent>
      </Tabs>

      {onContinue && (
        <div className="flex justify-end">
          <Button onClick={onContinue} className="bg-blue-600 hover:bg-blue-700 text-white">
            Continue <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Quick tile ---------------- */
function QuickTile({
  icon: Icon, color, title, caption, onClick,
}: { icon: any; color: "rose" | "sky"; title: string; caption: string; onClick?: () => void }) {
  const palette = color === "rose"
    ? "from-rose-50 to-rose-100/50 border-rose-200 text-rose-700"
    : "from-sky-50 to-sky-100/50 border-sky-200 text-sky-700";
  return (
    <button
      onClick={onClick}
      className={`text-left rounded-xl border bg-gradient-to-br p-4 hover:shadow-md transition-shadow ${palette}`}
    >
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-white/70 p-2"><Icon className="h-5 w-5" /></div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-slate-900 text-sm">{title}</div>
          <p className="text-xs text-slate-700 mt-0.5">{caption}</p>
        </div>
      </div>
    </button>
  );
}

/* ---------------- PTO Tab ---------------- */
function PTOTab({ demo }: { demo: boolean }) {
  const [requests, setRequests] = useState(PTO_DEMO);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: "vacation", start: "", end: "", hours: 8, reason: "" });

  const balance = { vacation: 64, sick: 24, personal: 16 };

  const submit = () => {
    if (!form.start || !form.end) { toast.error("Pick start and end dates."); return; }
    const newReq = { id: `p${Date.now()}`, ...form, status: "pending" as const };
    setRequests([newReq, ...requests]);
    setOpen(false);
    setForm({ type: "vacation", start: "", end: "", hours: 8, reason: "" });
    toast.success("Time-off request submitted — admin notified for approval.");
  };

  return (
    <div className="space-y-4 rounded-xl bg-white p-4 border border-slate-200">
      {/* Balances */}
      <div className="grid grid-cols-3 gap-3">
        <BalanceCard label="Vacation" hours={balance.vacation} color="emerald" />
        <BalanceCard label="Sick" hours={balance.sick} color="sky" />
        <BalanceCard label="Personal" hours={balance.personal} color="violet" />
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">My Requests</h3>
        <Button size="sm" onClick={() => setOpen(!open)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="h-4 w-4 mr-1" /> {open ? "Cancel" : "Request Time Off"}
        </Button>
      </div>

      {open && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-700">Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger className="text-slate-900"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="vacation">Vacation</SelectItem>
                  <SelectItem value="sick">Sick</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="bereavement">Bereavement</SelectItem>
                  <SelectItem value="jury_duty">Jury Duty</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-slate-700">Hours</Label>
              <Input type="number" min={1} max={200} value={form.hours}
                onChange={(e) => setForm({ ...form, hours: Number(e.target.value) })}
                className="text-slate-900" />
            </div>
            <div>
              <Label className="text-xs text-slate-700">Start Date</Label>
              <Input type="date" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} className="text-slate-900" />
            </div>
            <div>
              <Label className="text-xs text-slate-700">End Date</Label>
              <Input type="date" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} className="text-slate-900" />
            </div>
          </div>
          <div>
            <Label className="text-xs text-slate-700">Reason (optional)</Label>
            <Textarea rows={2} maxLength={2000} value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Family obligation, vacation, medical appointment…"
              className="text-slate-900" />
          </div>
          <Button onClick={submit} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Send className="h-4 w-4 mr-1" /> Submit Request
          </Button>
        </motion.div>
      )}

      <div className="space-y-2">
        {requests.map((r) => (
          <Card key={r.id} className="border-slate-200 bg-white">
            <CardContent className="p-3 flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="font-medium text-sm capitalize text-slate-900">{r.type.replace("_", " ")} · {r.hours}h</div>
                <div className="text-xs text-slate-900">{r.start} → {r.end}{r.reason ? ` · ${r.reason}` : ""}</div>
              </div>
              <StatusPill status={r.status} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function BalanceCard({ label, hours, color }: { label: string; hours: number; color: "emerald" | "sky" | "violet" }) {
  const palette = {
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
    sky:     "border-sky-200 bg-sky-50 text-sky-700",
    violet:  "border-violet-200 bg-violet-50 text-violet-700",
  }[color];
  return (
    <div className={`rounded-lg border p-3 ${palette}`}>
      <div className="text-[11px] uppercase font-semibold tracking-wider">{label}</div>
      <div className="text-2xl font-bold text-slate-900">{hours}<span className="text-sm font-normal text-slate-600"> hrs</span></div>
      <div className="text-[11px] text-slate-600">available balance</div>
    </div>
  );
}

function StatusPill({ status }: { status: "pending" | "approved" | "denied" }) {
  const map = {
    pending:  { icon: Clock, label: "Pending Admin", cls: "bg-amber-100 text-amber-800 border-amber-200" },
    approved: { icon: Check, label: "Approved",      cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
    denied:   { icon: X,     label: "Denied",        cls: "bg-rose-100 text-rose-800 border-rose-200" },
  }[status];
  const Icon = map.icon;
  return (
    <Badge variant="outline" className={`${map.cls} gap-1`}>
      <Icon className="h-3 w-3" /> {map.label}
    </Badge>
  );
}

/* ---------------- Shift Swap Tab ---------------- */
function SwapTab({ demo }: { demo: boolean }) {
  const [claimed, setClaimed] = useState<string[]>([]);
  const [posted, setPosted] = useState<string[]>([]);

  return (
    <div className="space-y-4 rounded-xl bg-white p-4 border border-slate-200">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
        <div className="font-semibold text-indigo-900 text-sm flex items-center gap-2">
          <Repeat className="h-4 w-4" /> How shift swaps work
        </div>
        <p className="text-xs text-slate-800 mt-1">
          Pick up an <strong className="text-slate-900">open shift</strong> below, or <strong className="text-slate-900">post one of yours</strong> for another caregiver to claim. All swaps need admin approval before they're locked into the schedule.
        </p>
      </div>

      {/* Open shifts */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Open Shifts ({OPEN_SHIFTS.length - claimed.length})</h3>
        <div className="space-y-2">
          {OPEN_SHIFTS.map((s) => {
            const isClaimed = claimed.includes(s.id);
            return (
              <Card key={s.id} className={`border ${isClaimed ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"}`}>
                <CardContent className="p-3 flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <div className="font-medium text-slate-900 text-sm">{s.client} · {s.service}</div>
                    <div className="text-xs text-slate-700">{s.date} · {s.time} · {s.miles}{s.premium ? ` · ${s.premium}` : ""}</div>
                  </div>
                  {isClaimed ? (
                    <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white gap-1"><Check className="h-3 w-3" /> Claimed — pending admin</Badge>
                  ) : (
                    <Button size="sm" variant="outline" className="border-indigo-300 text-indigo-700 hover:bg-indigo-50 bg-white"
                      onClick={() => { setClaimed([...claimed, s.id]); toast.success(`Claim submitted for ${s.client} — admin will confirm.`); }}>
                      Claim Shift
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* My shifts to post */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-2">My Upcoming Shifts</h3>
        <div className="space-y-2">
          {MY_SHIFTS.map((s) => {
            const isPosted = posted.includes(s.id);
            return (
              <Card key={s.id} className={`border ${isPosted ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"}`}>
                <CardContent className="p-3 flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <div className="font-medium text-slate-900 text-sm">{s.client}</div>
                    <div className="text-xs text-slate-700">{s.date} · {s.time}</div>
                  </div>
                  {isPosted ? (
                    <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200 gap-1">
                      <Clock className="h-3 w-3" /> Posted to swap board
                    </Badge>
                  ) : (
                    <Button size="sm" variant="ghost" className="text-indigo-700 hover:bg-indigo-50"
                      onClick={() => { setPosted([...posted, s.id]); toast.success(`Posted ${s.client} shift to the swap board.`); }}>
                      Post for Swap
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Documents Tab ---------------- */
function DocsTab({ demo }: { demo: boolean }) {
  const [docs, setDocs] = useState(DOCS_DEMO);
  const [form, setForm] = useState({ type: "cpr", name: "", expires: "", file: "" });
  const [open, setOpen] = useState(false);

  const submit = () => {
    if (!form.name || !form.expires) { toast.error("Add document name and expiration date."); return; }
    if (!form.file) { toast.error("Pick a file to upload."); return; }
    setDocs([{ id: `d${Date.now()}`, name: form.name, expires: form.expires, status: "active" as const }, ...docs]);
    setForm({ type: "cpr", name: "", expires: "", file: "" });
    setOpen(false);
    toast.success("Document uploaded — compliance tracker updated.");
  };

  return (
    <div className="space-y-4 rounded-xl bg-white p-4 border border-slate-200">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">My Credentials</h3>
        <Button size="sm" onClick={() => setOpen(!open)} className="bg-amber-600 hover:bg-amber-700 text-white">
          <Plus className="h-4 w-4 mr-1" /> {open ? "Cancel" : "Upload Document"}
        </Button>
      </div>

      {open && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-700">Credential Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger className="text-slate-900"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cpr">CPR</SelectItem>
                  <SelectItem value="first_aid">First Aid</SelectItem>
                  <SelectItem value="driver_license">Driver's License</SelectItem>
                  <SelectItem value="bci">BCI Background Check</SelectItem>
                  <SelectItem value="fbi">FBI Background Check</SelectItem>
                  <SelectItem value="tb_test">TB Test</SelectItem>
                  <SelectItem value="immunization">Immunization Record</SelectItem>
                  <SelectItem value="medication_admin">Medication Admin Cert</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-slate-700">Expiration Date</Label>
              <Input type="date" value={form.expires} onChange={(e) => setForm({ ...form, expires: e.target.value })} className="text-slate-900" />
            </div>
          </div>
          <div>
            <Label className="text-xs text-slate-700">Document Name / Issuer</Label>
            <Input maxLength={200} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. CPR — American Heart Association" className="text-slate-900" />
          </div>
          <div>
            <Label className="text-xs text-slate-700">File</Label>
            <Input type="file" accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setForm({ ...form, file: e.target.files?.[0]?.name || "" })}
              className="text-slate-900" />
            {form.file && <p className="text-[11px] text-slate-600 mt-1">Selected: {form.file}</p>}
          </div>
          <Button onClick={submit} className="bg-amber-600 hover:bg-amber-700 text-white">
            <Send className="h-4 w-4 mr-1" /> Upload & Submit
          </Button>
        </motion.div>
      )}

      <div className="space-y-2">
        {docs.map((d) => (
          <Card key={d.id} className="border-slate-200 bg-white">
            <CardContent className="p-3 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-3 min-w-0">
                <div className="rounded-lg bg-amber-100 p-2"><FileText className="h-4 w-4 text-amber-700" /></div>
                <div className="min-w-0">
                  <div className="font-medium text-sm capitalize text-slate-900">{d.name}</div>
                  <div className="text-xs text-slate-100">Expires {d.expires}</div>
                </div>
              </div>
              {d.status === "expiring" ? (
                <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200 gap-1">
                  <Clock className="h-3 w-3" /> Expiring soon
                </Badge>
              ) : (
                <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200 gap-1">
                  <Check className="h-3 w-3" /> Active
                </Badge>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-[11px] text-slate-600">
        Uploaded documents auto-sync to the compliance tracker. Admin is notified when items expire within 30 days.
      </p>
    </div>
  );
}

/* ---------------- Inbox Tab ---------------- */
function InboxTab({ demo }: { demo: boolean }) {
  const [items, setItems] = useState(ANNOUNCEMENTS);
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);
  const current = items.find((i) => i.id === active);

  const markRead = (id: string) => {
    setItems(items.map((i) => (i.id === id ? { ...i, unread: false } : i)));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-3 rounded-xl bg-white p-4 border border-slate-200">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Inbox className="h-4 w-4 text-violet-600" /> Announcements
          {items.some((i) => i.unread) && <Badge className="bg-violet-600 hover:bg-violet-600">{items.filter((i) => i.unread).length}</Badge>}
        </div>
        {items.map((it) => (
          <button key={it.id}
            onClick={() => { setActive(it.id); markRead(it.id); }}
            className={`w-full text-left rounded-lg border p-3 transition-colors ${
              active === it.id ? "border-violet-300 bg-white shadow-sm" : "border-slate-200 bg-white hover:bg-slate-50"
            }`}>
            <div className="flex items-start justify-between gap-2">
              <div className={`text-sm ${it.unread ? "font-bold text-slate-900" : "font-medium text-slate-700"}`}>
                {it.title}
              </div>
              {it.priority === "urgent" && <Badge className="bg-rose-600 hover:bg-rose-600 text-[10px]">URGENT</Badge>}
            </div>
            <div className="text-[11px] text-slate-700 mt-1">{it.from} · {it.date}</div>
          </button>
        ))}
      </div>

      <Card className="border-slate-200 bg-white min-h-[260px]">
        <CardContent className="p-4">
          {current ? (
            <>
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{current.title}</h3>
                  <p className="text-xs text-slate-700 mt-0.5">{current.from} · {current.date}</p>
                </div>
                {current.priority === "urgent" && <Badge className="bg-rose-600 hover:bg-rose-600">Urgent</Badge>}
              </div>
              <p className="text-sm text-slate-900 mt-3 leading-relaxed">{current.body}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => toast.success("Acknowledged — admin notified.")}>
                  <Check className="h-4 w-4 mr-1" /> Acknowledge
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toast.info("Reply sent to admin.")}>
                  Reply
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">Select an announcement to read.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
