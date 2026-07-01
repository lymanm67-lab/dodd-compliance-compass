import { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  User, FileText, CalendarDays, Heart, Clock, Download,
  Send, CheckCircle, XCircle, Eye, DollarSign, Shield,
  Play, Square, Plus, Loader2, Trash2,
  UserPlus, Mail, KeyRound, LogIn, ChevronDown, ChevronUp, Sparkles,
  ClipboardList, AlertTriangle, Award, ExternalLink, MapPin, FileSignature,
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import { ESSWizardChrome, type WizardStep } from "@/components/employee-portal/ESSWizardChrome";
import { ClockInOverrideDialog } from "@/components/employee-portal/ClockInOverrideDialog";
import { EmployeeCredentialsManager } from "@/components/employees/EmployeeCredentialsManager";
import { useIsZionsAgency } from "@/lib/zions/useIsZionsAgency";
import ZionsEmployeePortalPage from "@/pages/ZionsEmployeePortalPage";




// =========================================================
// Types
// =========================================================
type Profile = {
  id: string; user_id: string;
  display_name: string | null; employee_id: string | null;
  job_title: string | null; department: string | null;
  hire_date: string | null; phone: string | null; address: string | null;
  emergency_contact_name: string | null; emergency_contact_phone: string | null;
};
type PayStub = {
  id: string; period_start: string; period_end: string; paid_date: string | null;
  gross_amount: number; net_amount: number; pdf_url: string | null; notes: string | null;
};
type PtoBalance = {
  id: string; pto_type: string;
  available_hours: number; used_hours: number; total_hours: number;
};
type PtoRequest = {
  id: string; pto_type: string; start_date: string; end_date: string;
  hours: number; reason: string | null; status: string;
};
type Benefit = {
  id: string; plan_type: string; plan_name: string; provider: string | null;
  monthly_cost: number; coverage_start: string | null; status: string;
};
type TimeClock = {
  id: string; clock_in_at: string; clock_out_at: string | null;
  break_minutes: number; notes: string | null; location: string | null;
};

const fmt = (n: number) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtDate = (d: string | null) => d ? new Date(d + (d.length === 10 ? "T00:00:00" : "")).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
const fmtPeriod = (s: string, e: string) => {
  const sd = new Date(s + "T00:00:00"); const ed = new Date(e + "T00:00:00");
  const sm = sd.toLocaleDateString("en-US", { month: "short" });
  const em = ed.toLocaleDateString("en-US", { month: "short" });
  if (sm === em) return `${sm} ${sd.getDate()}–${ed.getDate()}, ${ed.getFullYear()}`;
  return `${sm} ${sd.getDate()} – ${em} ${ed.getDate()}, ${ed.getFullYear()}`;
};
const PTO_TYPES = ["vacation", "sick", "personal", "bereavement", "jury_duty", "other"];
const PLAN_TYPES = ["health", "dental", "vision", "retirement_401k", "life", "disability", "hsa", "fsa", "other"];

// =========================================================
// Demo data (used when signed out)
// =========================================================
const DEMO_PAY_STUBS = [
  { id: "d1", period_start: "2026-04-01", period_end: "2026-04-15", paid_date: "2026-04-18", gross_amount: 1591, net_amount: 1041, pdf_url: null, notes: null },
  { id: "d2", period_start: "2026-03-16", period_end: "2026-03-31", paid_date: "2026-04-04", gross_amount: 1480, net_amount: 968.88, pdf_url: null, notes: null },
  { id: "d3", period_start: "2026-03-01", period_end: "2026-03-15", paid_date: "2026-03-21", gross_amount: 1554, net_amount: 1017, pdf_url: null, notes: null },
  { id: "d4", period_start: "2026-02-16", period_end: "2026-02-28", paid_date: "2026-03-07", gross_amount: 1480, net_amount: 968.88, pdf_url: null, notes: null },
] as PayStub[];
const DEMO_BALANCES: PtoBalance[] = [
  { id: "b1", pto_type: "vacation", available_hours: 48, used_hours: 16, total_hours: 80 },
  { id: "b2", pto_type: "sick", available_hours: 16, used_hours: 8, total_hours: 24 },
  { id: "b3", pto_type: "personal", available_hours: 8, used_hours: 0, total_hours: 16 },
];
const DEMO_REQUESTS: PtoRequest[] = [
  { id: "r1", pto_type: "vacation", start_date: "2026-05-05", end_date: "2026-05-09", hours: 40, reason: null, status: "approved" },
  { id: "r2", pto_type: "sick", start_date: "2026-04-02", end_date: "2026-04-02", hours: 8, reason: null, status: "approved" },
  { id: "r3", pto_type: "personal", start_date: "2026-06-20", end_date: "2026-06-20", hours: 8, reason: null, status: "pending" },
];
const DEMO_BENEFITS: Benefit[] = [
  { id: "be1", plan_type: "health", plan_name: "Blue Cross PPO", provider: "Blue Cross", monthly_cost: 125, coverage_start: "2026-01-01", status: "active" },
  { id: "be2", plan_type: "dental", plan_name: "Delta Dental", provider: "Delta", monthly_cost: 28, coverage_start: "2026-01-01", status: "active" },
  { id: "be3", plan_type: "retirement_401k", plan_name: "Fidelity 401(k) — 3% match", provider: "Fidelity", monthly_cost: 0, coverage_start: "2026-01-01", status: "active" },
  { id: "be4", plan_type: "life", plan_name: "Life Insurance — $50,000", provider: "MetLife", monthly_cost: 8, coverage_start: "2026-01-01", status: "active" },
];
const DEMO_PROFILE: Profile = {
  id: "p0", user_id: "demo", display_name: "Maria Johnson", employee_id: "EMP-0042",
  job_title: "Direct Support Professional", department: "Adult Day Services",
  hire_date: "2024-03-15", phone: "(614) 555-0123", address: "1234 Oak St, Columbus, OH 43215",
  emergency_contact_name: "John Johnson", emergency_contact_phone: "(614) 555-0456",
};

// =========================================================
// Page
// =========================================================
export default function EmployeePortalPage() {
  // Tenant gate — Zion's-detected users get the branded Zion's portal.
  // Rendered as a wrapper so the inner component's hook order is stable
  // regardless of when the auth/tenant check resolves.
  const isZions = useIsZionsAgency();
  if (isZions) return <ZionsEmployeePortalPage />;
  return <GenericEmployeePortalPage />;
}

function GenericEmployeePortalPage() {


  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [override, setOverride] = useState<{ supervisor: string; reason: string } | null>(null);

  // Live data

  const [profile, setProfile] = useState<Profile | null>(null);
  const [payStubs, setPayStubs] = useState<PayStub[]>([]);
  const [balances, setBalances] = useState<PtoBalance[]>([]);
  const [requests, setRequests] = useState<PtoRequest[]>([]);
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [shifts, setShifts] = useState<TimeClock[]>([]);
  const [loading, setLoading] = useState(false);

  const [showDemo, setShowDemo] = useState(false);
  const hasNoLiveData = !!user && !profile && payStubs.length === 0 && balances.length === 0 && requests.length === 0 && benefits.length === 0 && shifts.length === 0;
  const isDemo = !user || showDemo;

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [p, ps, pb, pr, b, tc] = await Promise.all([
      supabase.from("employee_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("employee_pay_stubs").select("*").eq("user_id", user.id).order("period_end", { ascending: false }),
      supabase.from("employee_pto_balances").select("*").eq("user_id", user.id),
      supabase.from("employee_pto_requests").select("*").eq("user_id", user.id).order("start_date", { ascending: false }),
      supabase.from("employee_benefits").select("*").eq("user_id", user.id),
      supabase.from("employee_time_clock").select("*").eq("user_id", user.id).order("clock_in_at", { ascending: false }).limit(20),
    ]);
    setProfile((p.data as Profile) || null);
    setPayStubs((ps.data as PayStub[]) || []);
    setBalances((pb.data as PtoBalance[]) || []);
    setRequests((pr.data as PtoRequest[]) || []);
    setBenefits((b.data as Benefit[]) || []);
    setShifts((tc.data as TimeClock[]) || []);
    setLoading(false);
  }, [user]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Auto-enable demo preview for signed-in users with no data yet
  useEffect(() => {
    if (!loading && hasNoLiveData) setShowDemo(true);
  }, [loading, hasNoLiveData]);

  // Display data (live for signed-in, demo otherwise)
  const dProfile = isDemo ? DEMO_PROFILE : profile;
  const dPayStubs = isDemo ? DEMO_PAY_STUBS : payStubs;
  const dBalances = isDemo ? DEMO_BALANCES : balances;
  const dRequests = isDemo ? DEMO_REQUESTS : requests;
  const dBenefits = isDemo ? DEMO_BENEFITS : benefits;
  const dShifts = isDemo ? [] : shifts;


  // Computed stats
  const stats = useMemo(() => {
    const ytd = dPayStubs.reduce((acc, s) => {
      const yr = new Date(s.period_end).getFullYear();
      return yr === new Date().getFullYear() ? acc + Number(s.gross_amount) : acc;
    }, 0);
    const pto = dBalances.reduce((a, b) => a + Number(b.available_hours), 0);
    const nextPay = dPayStubs
      .map((s) => s.paid_date ? new Date(s.paid_date) : null)
      .filter((d): d is Date => !!d && d > new Date())
      .sort((a, b) => a.getTime() - b.getTime())[0];
    const monthlyBenefits = dBenefits.filter((b) => b.status === "active").reduce((a, b) => a + Number(b.monthly_cost), 0);
    return {
      ytd: ytd > 0 ? fmt(ytd) : "—",
      pto: dBalances.length ? `${pto} hrs` : "—",
      nextPay: nextPay ? nextPay.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—",
      benefits: monthlyBenefits > 0 ? `${fmt(monthlyBenefits)}/mo` : "—",
    };
  }, [dPayStubs, dBalances, dBenefits]);

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-6xl">
      {!user ? (
        <DemoDataBadge className="mb-4" />
      ) : showDemo ? (
        <div className="rounded-lg border bg-amber-500/10 border-amber-500/30 px-4 py-2 text-sm text-amber-700 dark:text-amber-300 flex items-center justify-between gap-3 flex-wrap">
          <span><strong>Demo preview</strong> — sample employee data so you can explore the portal. Your real data will replace this once you add records.</span>
          <Button size="sm" variant="outline" onClick={() => setShowDemo(false)}>Switch to my data</Button>
        </div>
      ) : (
        <div className="rounded-lg border bg-emerald-500/10 border-emerald-500/30 px-4 py-2 text-sm text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-3 flex-wrap">
          <span className="flex items-center gap-2"><strong>Live data</strong> — your real employee records. Add and edit using the buttons in each section.{loading && <Loader2 className="h-4 w-4 animate-spin" />}</span>
          <Button size="sm" variant="outline" onClick={() => setShowDemo(true)}>View demo data</Button>
        </div>
      )}


      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <User className="h-7 w-7 text-sky-400" /> Employee Self-Service
          </h1>
          <p className="text-muted-foreground mt-1">
            {!user
              ? "Sign in to add and manage your real pay stubs, PTO, benefits, and time clock entries."
              : isDemo
                ? "You're viewing sample data. Switch to your data above, or start adding records in any section below."
                : "View pay stubs, request time off, manage benefits & personal info"}
          </p>
        </div>
        {!user && (
          <Button asChild>
            <Link to="/auth">Sign in to add real data</Link>
          </Button>
        )}
        <LiveDemoToggle
          storageKey="livedemo:employee-portal"
          value={!isDemo}
          onChange={(live) => user && setShowDemo(!live)}
        />
      </div>

      {/* How to grant employees access — walkthrough */}
      <EmployeeAccessWalkthrough />

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "YTD Earnings", value: stats.ytd, icon: DollarSign, color: "text-emerald-400" },
          { label: "PTO Balance", value: stats.pto, icon: CalendarDays, color: "text-sky-400" },
          { label: "Next Pay Date", value: stats.nextPay, icon: Clock, color: "text-amber-400" },
          { label: "Benefits Cost", value: stats.benefits, icon: Heart, color: "text-rose-400" },
        ].map(c => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-sm text-foreground mb-1">
                <c.icon className={`h-4 w-4 ${c.color}`} /> {c.label}
              </div>
              <div className="text-xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ============ SEQUENTIAL WIZARD ============ */}
      {(() => {
        const isClockedIn = !!dShifts.find((s) => !s.clock_out_at);
        const visitGateOpen = isClockedIn || !!override;

        const STEPS: WizardStep[] = [
          { id: "profile", label: "Profile & Training", shortLabel: "Profile", icon: Award, color: "text-indigo-500",
            description: "Start here: confirm your personal info, certifications, and training status." },
          { id: "timeclock", label: "Clock In / Out", shortLabel: "Clock", icon: Clock, color: "text-sky-500",
            description: "Start of every shift. Your hours sync to payroll and EVV." },
          { id: "schedule", label: "Today's Schedule", shortLabel: "Schedule", icon: CalendarDays, color: "text-violet-500",
            description: "See who you're serving today, where, and what services are authorized." },
          { id: "logvisit", label: "Log Visit", shortLabel: "Log Visit", icon: ClipboardList, color: "text-emerald-500",
            description: "Document the service: EVV check-in/out, HPC notes, NMT mileage.",
            locked: !visitGateOpen,
            lockedReason: "You must clock in first, or use the override option." },
          { id: "incident", label: "Incident Reporting", shortLabel: "Incident", icon: AlertTriangle, color: "text-rose-500",
            description: "File MUI or UI reports for anything that happened during your shift." },
          { id: "forms", label: "Forms & Acknowledgments", shortLabel: "Forms", icon: FileSignature, color: "text-amber-500",
            description: "Sign outstanding forms, policies, and acknowledgments." },
          { id: "pay", label: "Pay & Documents", shortLabel: "Pay", icon: DollarSign, color: "text-emerald-600",
            description: "View pay stubs, time-off balances, and benefits." },
        ];

        const currentIndex = Math.max(0, STEPS.findIndex((s) => s.id === activeTab));
        const goTo = (i: number) => setActiveTab(STEPS[Math.min(STEPS.length - 1, Math.max(0, i))].id);

        return (
          <ESSWizardChrome
            steps={STEPS}
            currentIndex={currentIndex}
            onChange={goTo}
            onPrev={() => goTo(currentIndex - 1)}
            onNext={() => goTo(currentIndex + 1)}
            rightSlot={
              activeTab === "logvisit" && !visitGateOpen && !isDemo ? (
                <ClockInOverrideDialog onConfirm={(d) => setOverride(d)} />
              ) : activeTab === "logvisit" && override ? (
                <Badge variant="outline" className="border-amber-500/40 text-amber-700 dark:text-amber-400 gap-1">
                  <AlertTriangle className="h-3 w-3" /> Override active — {override.supervisor}
                </Badge>
              ) : null
            }
          >
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              {/* ============ 1. CLOCK ============ */}
              <TabsContent value="timeclock" className="space-y-4 mt-0">
                {isDemo ? (
                  <DemoTimeClock onGoTab={setActiveTab} />
                ) : (
                  <TimeClockTab shifts={dShifts} onChanged={loadAll} userId={user!.id} />
                )}
              </TabsContent>

              {/* ============ 2. SCHEDULE ============ */}
              <TabsContent value="schedule" className="space-y-4 mt-0">
                <LinkOutStep
                  title="View Today's Schedule"
                  description="Your assigned clients, locations, service codes, and authorized hours for the day."
                  to="/scheduling"
                  cta="Open Schedule"
                  icon={CalendarDays}
                  color="text-violet-500"
                  bullets={[
                    "See who you're working with today",
                    "Confirm location and start time",
                    "Check authorized service codes & units",
                  ]}
                />
              </TabsContent>

              {/* ============ 3. LOG VISIT ============ */}
              <TabsContent value="logvisit" className="space-y-4 mt-0">
                {!visitGateOpen ? (
                  <div className="rounded-lg border-2 border-dashed border-amber-500/40 bg-amber-500/5 p-6 text-center space-y-3">
                    <AlertTriangle className="h-10 w-10 mx-auto text-amber-500" />
                    <h3 className="font-semibold text-lg">Clock in first</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                      Logging a visit requires an active clock-in for accurate EVV and payroll records.
                      Use the <strong>Override</strong> button above only if the time clock is unavailable.
                    </p>
                    <Button variant="outline" onClick={() => setActiveTab("timeclock")} className="gap-1">
                      <ChevronUp className="h-4 w-4 rotate-90" /> Go to Time Clock
                    </Button>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-3 gap-3">
                    <LogVisitCard label="EVV Visit" desc="Electronic Visit Verification check-in/out" to="/evv" color="text-emerald-500" />
                    <LogVisitCard label="HPC / NMT Log" desc="Homemaker, Personal Care, Transportation notes" to="/logs" color="text-sky-500" />
                    <LogVisitCard label="Service Note" desc="Free-form daily service documentation" to="/operations/forms" color="text-violet-500" />
                  </div>
                )}
              </TabsContent>

              {/* ============ 4. INCIDENT ============ */}
              <TabsContent value="incident" className="space-y-4 mt-0">
                <LinkOutStep
                  title="Report an Incident (MUI / UI)"
                  description="Major Unusual Incidents must be reported within 4 hours. Unusual Incidents within 24 hours."
                  to="/incident-reporting"
                  cta="Open Incident Reporting"
                  icon={AlertTriangle}
                  color="text-rose-500"
                  bullets={[
                    "Guided MUI / UI classification",
                    "Auto-routes to QA Lead and DODD as required",
                    "Saves draft if you can't finish now",
                  ]}
                />
              </TabsContent>

              {/* ============ 5. FORMS ============ */}
              <TabsContent value="forms" className="space-y-4 mt-0">
                <LinkOutStep
                  title="Forms & Acknowledgments"
                  description="Review and sign any outstanding forms, policies, or acknowledgments."
                  to="/operations/forms"
                  cta="Open Forms Library"
                  icon={FileSignature}
                  color="text-amber-500"
                  bullets={[
                    "HR and compliance acknowledgments",
                    "Annual policy attestations",
                    "Client-specific service plans",
                  ]}
                />
              </TabsContent>

              {/* ============ 6. PAY & DOCUMENTS ============ */}
              <TabsContent value="pay" className="space-y-6 mt-0">
                {/* Pay stubs */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-base font-semibold flex items-center gap-2">
                      <FileText className="h-4 w-4 text-emerald-500" /> Pay Stubs
                    </h3>
                    {!isDemo && <PayStubDialog onSaved={loadAll} />}
                  </div>
                  {dPayStubs.length === 0 ? (
                    <EmptyState icon={FileText} title="No pay stubs yet" hint="Add your first pay stub to start tracking earnings." />
                  ) : dPayStubs.map(stub => (
                    <Card key={stub.id}>
                      <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div>
                          <p className="font-medium">{fmtPeriod(stub.period_start, stub.period_end)}</p>
                          <p className="text-sm text-muted-foreground">Paid: {fmtDate(stub.paid_date)}</p>
                        </div>
                        <div className="flex items-center gap-6 flex-wrap">
                          <div className="text-right"><p className="text-xs text-muted-foreground">Gross</p><p className="font-medium">{fmt(stub.gross_amount)}</p></div>
                          <div className="text-right"><p className="text-xs text-muted-foreground">Net</p><p className="font-semibold text-emerald-500">{fmt(stub.net_amount)}</p></div>
                          <div className="flex gap-2">
                            {stub.pdf_url ? (
                              <Button variant="outline" size="sm" className="gap-1" asChild>
                                <a href={stub.pdf_url} target="_blank" rel="noopener noreferrer"><Eye className="h-3 w-3" /> View</a>
                              </Button>
                            ) : (
                              <Button variant="outline" size="sm" className="gap-1" disabled><Eye className="h-3 w-3" /> View</Button>
                            )}
                            {!isDemo && (
                              <Button variant="ghost" size="sm" onClick={() => deleteRow("employee_pay_stubs", stub.id, loadAll)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </section>

                {/* PTO */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-base font-semibold flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-sky-500" /> Time Off Balances
                    </h3>
                    {!isDemo && <BalanceDialog onSaved={loadAll} />}
                  </div>
                  {dBalances.length === 0 ? (
                    <EmptyState icon={CalendarDays} title="No PTO balances yet" hint="Add a balance for vacation, sick, or personal time." />
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {dBalances.map(b => (
                        <Card key={b.id}>
                          <CardContent className="p-4 text-center">
                            <p className="text-sm text-foreground capitalize">{b.pto_type.replace("_", " ")}</p>
                            <p className="text-2xl font-bold text-sky-500">{b.available_hours} hrs</p>
                            <p className="text-xs text-muted-foreground">{b.used_hours} used of {b.total_hours}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-base">Request Time Off</CardTitle>
                      <PtoRequestDialog onSaved={loadAll} disabled={isDemo} />
                    </CardHeader>
                    <CardContent>
                      {isDemo && <p className="text-sm text-muted-foreground">Sign in to submit a real PTO request.</p>}
                      {!isDemo && dRequests.length === 0 && <p className="text-sm text-muted-foreground">No requests yet — click "New Request" above.</p>}
                      <div className="space-y-3 mt-3">
                        {dRequests.map(req => (
                          <div key={req.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 gap-2 flex-wrap">
                            <div>
                              <p className="font-medium capitalize">{req.pto_type.replace("_", " ")} — {fmtDate(req.start_date)}{req.start_date !== req.end_date ? ` to ${fmtDate(req.end_date)}` : ""}</p>
                              <p className="text-sm text-muted-foreground">{req.hours} hours{req.reason ? ` · ${req.reason}` : ""}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <StatusBadge status={req.status} />
                              {!isDemo && (
                                <Button variant="ghost" size="sm" onClick={() => deleteRow("employee_pto_requests", req.id, loadAll)}>
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </section>

                {/* Benefits */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-base font-semibold flex items-center gap-2">
                      <Heart className="h-4 w-4 text-rose-500" /> Benefits
                    </h3>
                    {!isDemo && <BenefitDialog onSaved={loadAll} />}
                  </div>
                  {dBenefits.length === 0 ? (
                    <EmptyState icon={Heart} title="No benefits enrolled" hint="Add a plan you're enrolled in (health, dental, 401k, etc)." />
                  ) : (
                    <div className="space-y-3">
                      {dBenefits.map(b => (
                        <div key={b.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 gap-2 flex-wrap">
                          <div className="flex items-center gap-3">
                            {b.status === "active" ? <CheckCircle className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-muted-foreground" />}
                            <div>
                              <p className="font-medium">{b.plan_name}</p>
                              <p className="text-sm text-muted-foreground capitalize">
                                {b.plan_type.replace("_", " ")}{b.provider ? ` · ${b.provider}` : ""}{b.coverage_start ? ` · Effective ${fmtDate(b.coverage_start)}` : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {Number(b.monthly_cost) > 0 && <p className="font-medium">{fmt(b.monthly_cost)}/mo</p>}
                            {!isDemo && (
                              <Button variant="ghost" size="sm" onClick={() => deleteRow("employee_benefits", b.id, loadAll)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </TabsContent>

              {/* ============ 7. PROFILE & TRAINING ============ */}
              <TabsContent value="profile" className="space-y-4 mt-0">
                <ProfileForm profile={dProfile} disabled={!user} userId={user?.id} onSaved={loadAll} />
                {user && !isDemo && (
                  <EmployeeCredentialsManager employeeProfileId={dProfile?.id} />
                )}
                <div className="grid sm:grid-cols-2 gap-3">
                  <LogVisitCard label="Training Matrix" desc="Required and completed training" to="/training-matrix" color="text-indigo-500" />
                  <LogVisitCard label="Certifications" desc="Track expirations and renewals" to="/certifications" color="text-emerald-500" />
                </div>
              </TabsContent>
            </Tabs>
          </ESSWizardChrome>
        );
      })()}
    </div>
  );
}

// =========================================================
// Wizard helper components
// =========================================================
function LinkOutStep({ title, description, to, cta, icon: Icon, color, bullets }: {
  title: string; description: string; to: string; cta: string;
  icon: React.ElementType; color: string; bullets: string[];
}) {
  return (
    <div className="rounded-lg border bg-muted/30 p-5 space-y-3">
      <div className="flex items-start gap-3">
        <Icon className={`h-5 w-5 mt-0.5 ${color}`} />
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <ul className="text-sm text-foreground space-y-1 pl-1">
        {bullets.map((b) => (
          <li key={b} className="flex items-start gap-2">
            <CheckCircle className="h-3.5 w-3.5 mt-0.5 text-emerald-500 flex-shrink-0" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
      <Button asChild className="gap-1">
        <Link to={to}>{cta} <ExternalLink className="h-3.5 w-3.5" /></Link>
      </Button>
    </div>
  );
}

function LogVisitCard({ label, desc, to, color }: { label: string; desc: string; to: string; color: string }) {
  return (
    <Link to={to} className="block group">
      <Card className="h-full hover:border-primary transition-colors">
        <CardContent className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <p className={`font-semibold ${color}`}>{label}</p>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
          </div>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </CardContent>
      </Card>
    </Link>
  );
}


// =========================================================
// Helpers
// =========================================================
async function deleteRow(table: "employee_pay_stubs" | "employee_pto_requests" | "employee_benefits" | "employee_pto_balances" | "employee_time_clock", id: string, refresh: () => void) {
  if (!confirm("Delete this entry?")) return;
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) toast.error(error.message);
  else { toast.success("Deleted"); refresh(); }
}

function EmptyState({ icon: Icon, title, hint }: { icon: React.ElementType; title: string; hint: string }) {
  return (
    <Card>
      <CardContent className="p-8 text-center space-y-2">
        <Icon className="h-10 w-10 mx-auto text-muted-foreground" />
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    approved: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    pending: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
    denied: "bg-rose-500/20 text-rose-600 dark:text-rose-400",
    cancelled: "bg-muted text-muted-foreground",
  };
  return <Badge className={map[status] || map.pending}>{status === "approved" ? <CheckCircle className="h-3 w-3 mr-1" /> : <Clock className="h-3 w-3 mr-1" />}{status}</Badge>;
}

// =========================================================
// Dialog: Pay stub
// =========================================================
function PayStubDialog({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ period_start: "", period_end: "", paid_date: "", gross_amount: "", net_amount: "", pdf_url: "" });

  const save = async () => {
    if (!user || !form.period_start || !form.period_end) { toast.error("Period dates required"); return; }
    setSaving(true);
    const { error } = await supabase.from("employee_pay_stubs").insert({
      user_id: user.id,
      period_start: form.period_start,
      period_end: form.period_end,
      paid_date: form.paid_date || null,
      gross_amount: Number(form.gross_amount) || 0,
      net_amount: Number(form.net_amount) || 0,
      pdf_url: form.pdf_url || null,
    });
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Pay stub added");
      setForm({ period_start: "", period_end: "", paid_date: "", gross_amount: "", net_amount: "", pdf_url: "" });
      setOpen(false); onSaved();
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" className="gap-1"><Plus className="h-4 w-4" /> Add Pay Stub</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add Pay Stub</DialogTitle><DialogDescription>Log a pay period and its earnings.</DialogDescription></DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Period Start</Label><Input type="date" value={form.period_start} onChange={e => setForm({ ...form, period_start: e.target.value })} /></div>
          <div className="space-y-1"><Label>Period End</Label><Input type="date" value={form.period_end} onChange={e => setForm({ ...form, period_end: e.target.value })} /></div>
          <div className="space-y-1"><Label>Paid Date</Label><Input type="date" value={form.paid_date} onChange={e => setForm({ ...form, paid_date: e.target.value })} /></div>
          <div className="space-y-1"><Label>PDF URL (optional)</Label><Input value={form.pdf_url} onChange={e => setForm({ ...form, pdf_url: e.target.value })} placeholder="https://..." /></div>
          <div className="space-y-1"><Label>Gross ($)</Label><Input type="number" step="0.01" value={form.gross_amount} onChange={e => setForm({ ...form, gross_amount: e.target.value })} /></div>
          <div className="space-y-1"><Label>Net ($)</Label><Input type="number" step="0.01" value={form.net_amount} onChange={e => setForm({ ...form, net_amount: e.target.value })} /></div>
        </div>
        <DialogFooter><Button onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// =========================================================
// Dialog: PTO Balance
// =========================================================
function BalanceDialog({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ pto_type: "vacation", available_hours: "", used_hours: "0", total_hours: "" });

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("employee_pto_balances").upsert({
      user_id: user.id,
      pto_type: form.pto_type,
      available_hours: Number(form.available_hours) || 0,
      used_hours: Number(form.used_hours) || 0,
      total_hours: Number(form.total_hours) || 0,
    }, { onConflict: "user_id,pto_type" });
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success("Balance saved"); setOpen(false); onSaved(); }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" variant="outline" className="gap-1"><Plus className="h-4 w-4" /> Add/Update Balance</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>PTO Balance</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Type</Label>
            <Select value={form.pto_type} onValueChange={(v) => setForm({ ...form, pto_type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{PTO_TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t.replace("_", " ")}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><Label>Available</Label><Input type="number" step="0.5" value={form.available_hours} onChange={e => setForm({ ...form, available_hours: e.target.value })} /></div>
            <div><Label>Used</Label><Input type="number" step="0.5" value={form.used_hours} onChange={e => setForm({ ...form, used_hours: e.target.value })} /></div>
            <div><Label>Total</Label><Input type="number" step="0.5" value={form.total_hours} onChange={e => setForm({ ...form, total_hours: e.target.value })} /></div>
          </div>
        </div>
        <DialogFooter><Button onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// =========================================================
// Dialog: PTO Request
// =========================================================
function PtoRequestDialog({ onSaved, disabled }: { onSaved: () => void; disabled: boolean }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ pto_type: "vacation", start_date: "", end_date: "", hours: "8", reason: "" });

  const save = async () => {
    if (!user || !form.start_date || !form.end_date) { toast.error("Dates required"); return; }
    setSaving(true);
    const { error } = await supabase.from("employee_pto_requests").insert({
      user_id: user.id,
      pto_type: form.pto_type,
      start_date: form.start_date,
      end_date: form.end_date,
      hours: Number(form.hours) || 0,
      reason: form.reason || null,
      status: "pending",
    });
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success("Request submitted"); setForm({ pto_type: "vacation", start_date: "", end_date: "", hours: "8", reason: "" }); setOpen(false); onSaved(); }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" className="gap-1" disabled={disabled}><Send className="h-4 w-4" /> New Request</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Request Time Off</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Type</Label>
              <Select value={form.pto_type} onValueChange={(v) => setForm({ ...form, pto_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{PTO_TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t.replace("_", " ")}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Hours</Label><Input type="number" step="0.5" value={form.hours} onChange={e => setForm({ ...form, hours: e.target.value })} /></div>
            <div><Label>Start</Label><Input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} /></div>
            <div><Label>End</Label><Input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} /></div>
          </div>
          <div><Label>Reason (optional)</Label><Textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} maxLength={2000} /></div>
        </div>
        <DialogFooter><Button onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// =========================================================
// Dialog: Benefit
// =========================================================
function BenefitDialog({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ plan_type: "health", plan_name: "", provider: "", monthly_cost: "", coverage_start: "", status: "active" });

  const save = async () => {
    if (!user || !form.plan_name) { toast.error("Plan name required"); return; }
    setSaving(true);
    const { error } = await supabase.from("employee_benefits").insert({
      user_id: user.id,
      plan_type: form.plan_type,
      plan_name: form.plan_name,
      provider: form.provider || null,
      monthly_cost: Number(form.monthly_cost) || 0,
      coverage_start: form.coverage_start || null,
      status: form.status,
    });
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success("Benefit added"); setForm({ plan_type: "health", plan_name: "", provider: "", monthly_cost: "", coverage_start: "", status: "active" }); setOpen(false); onSaved(); }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" className="gap-1"><Plus className="h-4 w-4" /> Add Benefit</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add Benefit</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Plan Type</Label>
              <Select value={form.plan_type} onValueChange={(v) => setForm({ ...form, plan_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{PLAN_TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t.replace("_", " ")}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["active", "pending", "ended", "waived"].map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div><Label>Plan Name</Label><Input value={form.plan_name} onChange={e => setForm({ ...form, plan_name: e.target.value })} maxLength={200} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Provider</Label><Input value={form.provider} onChange={e => setForm({ ...form, provider: e.target.value })} maxLength={200} /></div>
            <div><Label>Monthly Cost ($)</Label><Input type="number" step="0.01" value={form.monthly_cost} onChange={e => setForm({ ...form, monthly_cost: e.target.value })} /></div>
          </div>
          <div><Label>Coverage Start</Label><Input type="date" value={form.coverage_start} onChange={e => setForm({ ...form, coverage_start: e.target.value })} /></div>
        </div>
        <DialogFooter><Button onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// =========================================================
// Profile Form (inline edit)
// =========================================================
function ProfileForm({ profile, disabled, userId, onSaved }: { profile: Profile | null; disabled: boolean; userId?: string; onSaved: () => void }) {
  const [form, setForm] = useState<Partial<Profile>>(profile || {});
  const [saving, setSaving] = useState(false);
  useEffect(() => { setForm(profile || {}); }, [profile]);

  const save = async () => {
    if (!userId) return;
    setSaving(true);
    const payload = {
      user_id: userId,
      display_name: form.display_name || null,
      employee_id: form.employee_id || null,
      job_title: form.job_title || null,
      department: form.department || null,
      hire_date: form.hire_date || null,
      phone: form.phone || null,
      address: form.address || null,
      emergency_contact_name: form.emergency_contact_name || null,
      emergency_contact_phone: form.emergency_contact_phone || null,
    };
    const { error } = await supabase.from("employee_profiles").upsert(payload, { onConflict: "user_id" });
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success("Profile saved"); onSaved(); }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-sky-400" /> Personal Information</CardTitle>
        <CardDescription>{disabled ? "Sign in to edit your real profile." : "Update your contact info and emergency contact. Saving will replace the sample data with your records."}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1"><Label>Full Name</Label><Input value={form.display_name || ""} disabled={disabled} maxLength={200} onChange={e => setForm({ ...form, display_name: e.target.value })} /></div>
          <div className="space-y-1"><Label>Employee ID</Label><Input value={form.employee_id || ""} disabled={disabled} maxLength={50} onChange={e => setForm({ ...form, employee_id: e.target.value })} /></div>
          <div className="space-y-1"><Label>Job Title</Label><Input value={form.job_title || ""} disabled={disabled} maxLength={200} onChange={e => setForm({ ...form, job_title: e.target.value })} /></div>
          <div className="space-y-1"><Label>Department</Label><Input value={form.department || ""} disabled={disabled} maxLength={200} onChange={e => setForm({ ...form, department: e.target.value })} /></div>
          <div className="space-y-1"><Label>Phone</Label><Input value={form.phone || ""} disabled={disabled} maxLength={50} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="space-y-1"><Label>Hire Date</Label><Input type="date" value={form.hire_date || ""} disabled={disabled} onChange={e => setForm({ ...form, hire_date: e.target.value })} /></div>
          <div className="space-y-1 md:col-span-2"><Label>Address</Label><Input value={form.address || ""} disabled={disabled} maxLength={500} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
          <div className="space-y-1"><Label>Emergency Contact Name</Label><Input value={form.emergency_contact_name || ""} disabled={disabled} maxLength={200} onChange={e => setForm({ ...form, emergency_contact_name: e.target.value })} /></div>
          <div className="space-y-1"><Label>Emergency Contact Phone</Label><Input value={form.emergency_contact_phone || ""} disabled={disabled} maxLength={50} onChange={e => setForm({ ...form, emergency_contact_phone: e.target.value })} /></div>
        </div>
        <Button onClick={save} disabled={disabled || saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}</Button>
      </CardContent>
    </Card>
  );
}

// =========================================================
// Time Clock Tab
// =========================================================
function TimeClockTab({ shifts, onChanged, userId }: { shifts: TimeClock[]; onChanged: () => void; userId: string }) {
  const openShift = shifts.find((s) => !s.clock_out_at);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [breakMin, setBreakMin] = useState("0");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!openShift) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [openShift]);

  const elapsed = openShift ? Math.max(0, now - new Date(openShift.clock_in_at).getTime()) : 0;
  const hh = Math.floor(elapsed / 3600000);
  const mm = Math.floor((elapsed % 3600000) / 60000);
  const ss = Math.floor((elapsed % 60000) / 1000);

  const clockIn = async () => {
    setBusy(true);
    const { error } = await supabase.from("employee_time_clock").insert({
      user_id: userId,
      clock_in_at: new Date().toISOString(),
      break_minutes: 0,
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else { toast.success("Clocked in"); onChanged(); }
  };

  const clockOut = async () => {
    if (!openShift) return;
    setBusy(true);
    const { error } = await supabase.from("employee_time_clock").update({
      clock_out_at: new Date().toISOString(),
      break_minutes: Number(breakMin) || 0,
      notes: notes || null,
    }).eq("id", openShift.id);
    setBusy(false);
    if (error) toast.error(error.message);
    else { toast.success("Clocked out"); setBreakMin("0"); setNotes(""); onChanged(); }
  };

  // Weekly totals
  const weekStart = useMemo(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d;
  }, []);
  const weeklyMin = shifts.filter((s) => s.clock_out_at && new Date(s.clock_in_at) >= weekStart)
    .reduce((acc, s) => {
      const mins = (new Date(s.clock_out_at!).getTime() - new Date(s.clock_in_at).getTime()) / 60000 - Number(s.break_minutes || 0);
      return acc + Math.max(0, mins);
    }, 0);
  const weeklyHours = Math.floor(weeklyMin / 60);
  const weeklyRemMin = Math.round(weeklyMin % 60);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5 text-sky-400" /> Time Clock</CardTitle>
          <CardDescription>Clock in when you start working. Hours sync to payroll & attendance.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {openShift ? (
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="text-sm text-muted-foreground">Currently clocked in since {new Date(openShift.clock_in_at).toLocaleTimeString()}</p>
                  <p className="text-3xl font-mono font-bold text-emerald-500">
                    {String(hh).padStart(2, "0")}:{String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Break (min)</Label><Input type="number" min="0" value={breakMin} onChange={e => setBreakMin(e.target.value)} /></div>
                <div><Label>Notes (optional)</Label><Input value={notes} onChange={e => setNotes(e.target.value)} maxLength={2000} /></div>
              </div>
              <Button onClick={clockOut} disabled={busy} className="gap-2 w-full sm:w-auto" variant="destructive">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Square className="h-4 w-4" />} Clock Out
              </Button>
            </div>
          ) : (
            <Button onClick={clockIn} disabled={busy} size="lg" className="gap-2 w-full sm:w-auto">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Play className="h-5 w-5" />} Clock In
            </Button>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded bg-muted/30">
              <p className="text-xs text-muted-foreground">This week</p>
              <p className="text-xl font-bold">{weeklyHours}h {weeklyRemMin}m</p>
            </div>
            <div className="p-3 rounded bg-muted/30">
              <p className="text-xs text-muted-foreground">Recent shifts</p>
              <p className="text-xl font-bold">{shifts.filter(s => s.clock_out_at).length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Recent Shifts</CardTitle></CardHeader>
        <CardContent>
          {shifts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No shifts yet. Clock in to record your first shift.</p>
          ) : (
            <div className="space-y-2">
              {shifts.map(s => {
                const mins = s.clock_out_at ? (new Date(s.clock_out_at).getTime() - new Date(s.clock_in_at).getTime()) / 60000 - Number(s.break_minutes || 0) : 0;
                const h = Math.floor(mins / 60); const m = Math.round(mins % 60);
                return (
                  <div key={s.id} className="flex items-center justify-between p-3 rounded bg-muted/30 gap-2 flex-wrap">
                    <div>
                      <p className="font-medium">{new Date(s.clock_in_at).toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {s.clock_out_at ? `→ ${new Date(s.clock_out_at).toLocaleTimeString()} · ${h}h ${m}m` : "In progress"}
                        {s.break_minutes ? ` · ${s.break_minutes}m break` : ""}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => deleteRow("employee_time_clock", s.id, onChanged)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

// =========================================================
// Demo Time Clock (localStorage-backed, no DB)
// =========================================================
const LS_KEY = "demo_timeclock_v3";
type DemoShift = { date: string; clockIn: string; clockOut: string | null; breakMin: number };
type DemoState = { activeStart: string | null; activeBreakMin: number; shifts: DemoShift[] };

function loadDemoState(): DemoState {
  try {
    localStorage.removeItem("demo_timeclock_v1");
    localStorage.removeItem("demo_timeclock_v2");
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { activeStart: null, activeBreakMin: 0, shifts: [] };
}

function saveDemoState(s: DemoState) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch {}
}

function fmtElapsed(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function DemoTimeClock({ onGoTab }: { onGoTab: (t: string) => void }) {
  const [state, setState] = useState<DemoState>(() => loadDemoState());
  const [now, setNow] = useState<number>(Date.now());

  useEffect(() => { saveDemoState(state); }, [state]);
  useEffect(() => {
    if (!state.activeStart) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [state.activeStart]);

  const onClock = () => {
    if (state.activeStart) {
      // clock out
      const out = new Date().toISOString();
      const date = state.activeStart.slice(0, 10);
      const newShift: DemoShift = {
        date,
        clockIn: state.activeStart,
        clockOut: out,
        breakMin: state.activeBreakMin,
      };
      setState({ activeStart: null, activeBreakMin: 0, shifts: [newShift, ...state.shifts] });
      toast.success("Clocked out");
    } else {
      setState({ ...state, activeStart: new Date().toISOString(), activeBreakMin: 0 });
      toast.success("Clocked in");
    }
  };

  const addBreak = (mins: number) => {
    if (!state.activeStart) return;
    setState({ ...state, activeBreakMin: Math.max(0, state.activeBreakMin + mins) });
  };

  const elapsedMs = state.activeStart ? now - new Date(state.activeStart).getTime() : 0;
  const elapsedMin = Math.max(0, Math.floor(elapsedMs / 60000) - state.activeBreakMin);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayShifts = state.shifts.filter(s => s.date === todayStr);
  const todayWorkedMin = todayShifts.reduce((acc, s) => {
    if (!s.clockOut) return acc;
    const mins = (new Date(s.clockOut).getTime() - new Date(s.clockIn).getTime()) / 60000 - s.breakMin;
    return acc + Math.max(0, mins);
  }, 0) + (state.activeStart ? elapsedMin : 0);
  const todayBreakMin = todayShifts.reduce((a, s) => a + s.breakMin, 0) + state.activeBreakMin;

  // Pay period = last 14 days (demo)
  const periodStart = new Date(); periodStart.setDate(periodStart.getDate() - 13);
  const periodShifts = state.shifts.filter(s => new Date(s.date) >= periodStart);
  const periodMin = periodShifts.reduce((acc, s) => {
    if (!s.clockOut) return acc;
    const mins = (new Date(s.clockOut).getTime() - new Date(s.clockIn).getTime()) / 60000 - s.breakMin;
    return acc + Math.max(0, mins);
  }, 0);

  const flagShift = (s: DemoShift) => {
    const inH = new Date(s.clockIn).getHours() + new Date(s.clockIn).getMinutes() / 60;
    if (inH > 8.25) return { label: "Late in", color: "bg-amber-100 text-amber-700" };
    if (s.clockOut) {
      const outH = new Date(s.clockOut).getHours() + new Date(s.clockOut).getMinutes() / 60;
      if (outH < 16.75) return { label: "Early out", color: "bg-orange-100 text-orange-700" };
    }
    return null;
  };

  const recent = state.shifts.slice(0, 7);
  const flagCount = recent.filter(flagShift).length;

  return (
    <div className="space-y-4">
      {/* Clock In / Out hero */}
      <Card className="border-sky-200">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="text-sm text-muted-foreground">Current shift</div>
              <div className="text-3xl font-bold tabular-nums">
                {state.activeStart ? fmtElapsed(elapsedMs) : "—"}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {state.activeStart
                  ? `Started ${new Date(state.activeStart).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · Break ${state.activeBreakMin}m`
                  : "Not clocked in"}
              </div>
            </div>
            <div className="flex gap-2">
              {state.activeStart && (
                <>
                  <Button variant="outline" size="sm" onClick={() => addBreak(15)}>+15m break</Button>
                  <Button variant="outline" size="sm" onClick={() => addBreak(-15)} disabled={state.activeBreakMin <= 0}>-15m</Button>
                </>
              )}
              <Button
                size="lg"
                onClick={onClock}
                className={state.activeStart ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"}
              >
                {state.activeStart ? <><Square className="h-5 w-5 mr-2" /> Clock Out</> : <><Play className="h-5 w-5 mr-2" /> Clock In</>}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Demo only — state persists in this browser. Live shifts sync to payroll for signed-in employees.
          </p>
        </CardContent>
      </Card>

      {/* Today summary + Pay period */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Today</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Hours worked</span><span className="font-semibold tabular-nums">{(todayWorkedMin / 60).toFixed(2)} h</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Break time</span><span className="tabular-nums">{todayBreakMin} min</span></div>
            <div className="flex justify-between items-center"><span className="text-muted-foreground text-sm">Status</span>
              <Badge variant={state.activeStart ? "default" : "secondary"}>{state.activeStart ? "On the clock" : "Off"}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Pay period (14-day)</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Hours this period</span><span className="font-semibold tabular-nums">{(periodMin / 60).toFixed(2)} h</span></div>
            <div className="text-xs text-muted-foreground">
              Syncs to next paycheck →{" "}
              <button className="text-sky-600 hover:underline" onClick={() => onGoTab("paystubs")}>Pay Stubs</button>
            </div>
            <div className="flex justify-between pt-2 border-t"><span className="text-muted-foreground">PTO hours used (period)</span><span className="tabular-nums">0.0 h</span></div>
            <div className="text-xs text-muted-foreground">
              Manage time off →{" "}
              <button className="text-sky-600 hover:underline" onClick={() => onGoTab("pto")}>Time Off</button>
            </div>
            <div className="flex justify-between pt-2 border-t"><span className="text-muted-foreground">Late / early flags (7d)</span>
              <Badge variant={flagCount ? "destructive" : "secondary"}>{flagCount}</Badge>
            </div>
            <div className="text-xs text-muted-foreground">Rolls up to your attendance record.</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent shifts */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Recent shifts (last 7)</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-2">Date</th>
                  <th className="text-left px-4 py-2">In</th>
                  <th className="text-left px-4 py-2">Out</th>
                  <th className="text-right px-4 py-2">Break</th>
                  <th className="text-right px-4 py-2">Total</th>
                  <th className="text-left px-4 py-2">Flag</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-muted-foreground py-6">No shifts yet — clock in to start.</td></tr>
                )}
                {recent.map((s, i) => {
                  const flag = flagShift(s);
                  const totalMin = s.clockOut
                    ? Math.max(0, (new Date(s.clockOut).getTime() - new Date(s.clockIn).getTime()) / 60000 - s.breakMin)
                    : 0;
                  return (
                    <tr key={i} className="border-t">
                      <td className="px-4 py-2">{new Date(s.date).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</td>
                      <td className="px-4 py-2 tabular-nums">{new Date(s.clockIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                      <td className="px-4 py-2 tabular-nums">{s.clockOut ? new Date(s.clockOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{s.breakMin}m</td>
                      <td className="px-4 py-2 text-right tabular-nums font-medium">{(totalMin / 60).toFixed(2)}h</td>
                      <td className="px-4 py-2">{flag ? <span className={`text-xs px-2 py-0.5 rounded ${flag.color}`}>{flag.label}</span> : <span className="text-xs text-muted-foreground">On time</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ====================================================================
// EmployeeAccessWalkthrough — collapsible "how to invite employees" demo
// ====================================================================
function EmployeeAccessWalkthrough() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const steps = [
    {
      icon: Mail,
      title: "1. Share the portal link with your employee",
      color: "from-sky-500 to-blue-600",
      body: (
        <>
          Send each employee the direct link:{" "}
          <code className="px-1.5 py-0.5 rounded bg-muted text-foreground text-xs">
            {typeof window !== "undefined" ? window.location.origin : ""}/employee-portal
          </code>
          . They'll land on this same page.
        </>
      ),
    },
    {
      icon: UserPlus,
      title: "2. Employee creates their own account",
      color: "from-emerald-500 to-teal-600",
      body: (
        <>
          They click <strong>"Sign in to add real data"</strong> at the top of the portal, then choose{" "}
          <strong>Sign Up</strong>. They enter their <em>work email</em> + a password (or use Google).
          No admin invite needed — each employee owns their own login.
        </>
      ),
    },
    {
      icon: KeyRound,
      title: "3. Their data is private & secure",
      color: "from-violet-500 to-purple-600",
      body: (
        <>
          Row-level security automatically scopes every record (pay stubs, PTO, time clock, profile) to
          that user's ID. Employees only see <strong>their own</strong> data — never another employee's,
          even on the same agency account.
        </>
      ),
    },
    {
      icon: LogIn,
      title: "4. They log in & start clocking in",
      color: "from-amber-500 to-orange-600",
      body: (
        <>
          On return visits, they sign in and the portal loads their live records. They can clock in/out,
          request PTO, update emergency contacts, and download pay stubs — all self-serve.
        </>
      ),
    },
  ];

  const current = steps[step];
  const Icon = current.icon;

  return (
    <Card className="border-sky-500/30 bg-gradient-to-br from-sky-500/5 via-background to-violet-500/5">
      <CardHeader className="pb-3">
        <button
          onClick={() => setOpen(o => !o)}
          className="flex items-center justify-between w-full text-left group"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-sky-500 to-violet-600 flex items-center justify-center shadow-md">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                How do I give my employees access?
                <Badge variant="secondary" className="text-xs">4-step walkthrough</Badge>
              </CardTitle>
              <CardDescription className="mt-0.5">
                Each employee signs themselves up — no manual user creation required.
              </CardDescription>
            </div>
          </div>
          {open ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
        </button>
      </CardHeader>

      {open && (
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            {steps.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  i === step ? "bg-sky-500" : i < step ? "bg-emerald-500" : "bg-muted"
                }`}
                aria-label={`Go to step ${i + 1}`}
              />
            ))}
          </div>

          <div className="rounded-lg border bg-card p-5">
            <div className="flex items-start gap-4">
              <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${current.color} flex items-center justify-center shadow-md shrink-0`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-base mb-2">{current.title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{current.body}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep(s => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">Step {step + 1} of {steps.length}</span>
            {step < steps.length - 1 ? (
              <Button size="sm" onClick={() => setStep(s => s + 1)}>
                Next step
              </Button>
            ) : (
              <Button size="sm" asChild>
                <Link to="/auth">Try the sign-up flow</Link>
              </Button>
            )}
          </div>

          <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200 flex gap-2">
            <Shield className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>Admin tip:</strong> Want to pre-approve employees or assign roles? Use{" "}
              <Link to="/team" className="underline font-medium">Team Management</Link> to send branded
              invites (owner, qa_lead, dsp).
            </span>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
