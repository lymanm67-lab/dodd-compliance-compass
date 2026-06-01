import { useEffect, useState } from "react";
import { ZIONS_START_SHIFT_EVT } from "@/lib/zions/activeShift";
import { notifyZionsEvent, ZIONS_CLOCK_EVT, ZIONS_FORM_EVT } from "@/lib/zions/notifications";
import { ZionsNotificationBell } from "@/components/zions/ZionsNotificationBell";
import { ZionsEmployeePicker } from "@/components/zions/ZionsEmployeePicker";
import { useZionsActiveEmployee } from "@/hooks/useZionsActiveEmployee";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  Award, Clock, CalendarDays, ClipboardList, AlertTriangle,
  FileSignature, DollarSign, Building2, ArrowLeft, UserPlus,
  FileSpreadsheet, Car, Pill, MapPin, Camera, ShieldCheck, Sparkles, Inbox,
  ChevronDown, ChevronUp,
} from "lucide-react";
import { ZionsRequestsHub } from "@/components/zions/ZionsRequestsHub";
import AdvancedScheduler from "@/components/scheduling/AdvancedScheduler";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ESSWizardChrome, type WizardStep } from "@/components/employee-portal/ESSWizardChrome";
import { ZionsClockInWalkthrough } from "@/components/zions/ZionsClockInWalkthrough";
import { DemoTimeClock } from "@/components/employee-portal/DemoTimeClock";
import { EVVClockInOut } from "@/components/evv/EVVClockInOut";
import { ZionsUnifiedClock } from "@/components/zions/ZionsUnifiedClock";
import { ZionsHPCLogForm } from "@/components/zions/ZionsHPCLogForm";
import { ZionsTransportLogForm } from "@/components/zions/ZionsTransportLogForm";
import { ZionsMARForm } from "@/components/zions/ZionsMARForm";
import { ZionsProfileForm } from "@/components/zions/ZionsProfileForm";
import { ZionsScheduleForm } from "@/components/zions/ZionsScheduleForm";
import { ZionsIncidentForm } from "@/components/zions/ZionsIncidentForm";
import { ZionsSignOffsForm } from "@/components/zions/ZionsSignOffsForm";
import { ZionsPayDocumentsForm } from "@/components/zions/ZionsPayDocumentsForm";
import { FormsLibraryDrawer } from "@/components/forms-engine";

import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";

import sceneClockIn from "@/assets/zions/scene-clockin.jpg";
import sceneHPC from "@/assets/zions/scene-hpc.jpg";
import sceneTransport from "@/assets/zions/scene-transport.jpg";
import sceneMAR from "@/assets/zions/scene-mar.jpg";

const STEPS: WizardStep[] = [
  { id: "profile",   label: "Caregiver Profile & Training", shortLabel: "Profile",  icon: Award,          color: "text-indigo-500", description: "Confirm this caregiver's personal info, certifications, and training status. (To onboard a brand-new hire, use + New Hire in the Admin toolbar above.)" },
  { id: "schedule",  label: "Today's Schedule",   shortLabel: "Schedule", icon: CalendarDays,   color: "text-violet-500", description: "Who you're serving today, where, and what's authorized." },
  { id: "clock",     label: "Clock In / Out",     shortLabel: "Clock",    icon: Clock,          color: "text-sky-500",    description: "Start every shift. Hours sync to payroll and EVV." },
  { id: "logvisit",  label: "Log Visit",          shortLabel: "Log Visit", icon: ClipboardList, color: "text-emerald-500", description: "HPC daily log, Transportation mileage, MAR/TAR — paperless." },
  { id: "incident",  label: "Incident Reporting", shortLabel: "Incident", icon: AlertTriangle,  color: "text-rose-500",   description: "File MUI or UI reports for anything that happened during your shift." },
  { id: "forms",     label: "Forms & Sign-offs",  shortLabel: "Forms",    icon: FileSignature,  color: "text-amber-500",  description: "Sign outstanding policies and acknowledgments." },
  { id: "requests",  label: "Requests & Inbox",   shortLabel: "Requests", icon: Inbox,          color: "text-violet-500", description: "Time-off, shift swaps, document uploads, and announcements from admin." },
  { id: "pay",       label: "Pay & Documents",    shortLabel: "Pay",      icon: DollarSign,     color: "text-emerald-600", description: "View pay stubs, time-off balances, and benefits." },
];

export default function ZionsEmployeePortalPage() {
  const [activeId, setActiveId] = useState("profile");
  const [visitTab, setVisitTab] = useState("hpc");
  const [liveMode, setLiveMode] = useState(true);
  const { employee, allEmployees, setEmployeeId, isDemo } = useZionsActiveEmployee({ live: liveMode });
  const currentIndex = Math.max(0, STEPS.findIndex((s) => s.id === activeId));
  const goTo = (i: number) => setActiveId(STEPS[Math.min(STEPS.length - 1, Math.max(0, i))].id);
  const goToId = (id: string) => { const i = STEPS.findIndex(s => s.id === id); if (i >= 0) goTo(i); };

  // When a shift is "Started" from the scheduler, jump to the Clock step.
  useEffect(() => {
    const handler = () => goToId("clock");
    window.addEventListener(ZIONS_START_SHIFT_EVT, handler);
    return () => window.removeEventListener(ZIONS_START_SHIFT_EVT, handler);
  }, []);

  // Listen for clock + form events and notify the configured recipients.
  useEffect(() => {
    const onClock = (e: Event) => {
      const d = (e as CustomEvent).detail || {};
      const kind = d.kind === "clockOut" ? "clockOut" : "clockIn";
      const title = kind === "clockIn" ? "Staff clocked in" : "Staff clocked out";
      const parts = [d.source === "evv" ? "EVV visit" : "Quick Clock", d.clientName, d.service]
        .filter(Boolean);
      void notifyZionsEvent({
        kind,
        title,
        detail: parts.join(" · "),
        formTitle: title,
        individualServed: d.clientName,
      });
    };
    const onForm = (e: Event) => {
      const d = (e as CustomEvent).detail || {};
      void notifyZionsEvent({
        kind: "formSubmit",
        title: `Form submitted: ${d.formTitle || "Form"}`,
        detail: d.category,
        formTitle: d.formTitle,
      });
    };
    window.addEventListener(ZIONS_CLOCK_EVT, onClock);
    window.addEventListener(ZIONS_FORM_EVT, onForm);
    return () => {
      window.removeEventListener(ZIONS_CLOCK_EVT, onClock);
      window.removeEventListener(ZIONS_FORM_EVT, onForm);
    };
  }, []);

  return (
    <div className="force-light-theme min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <Helmet>
        <title>Zion's Caregivers — Employee Portal | FocusOS</title>
        <meta name="description" content="Branded 8-step caregiver walkthrough for Zion's Caregivers LLC: clock in, document HPC, transport, MAR/TAR, requests & inbox, view pay — all from any phone." />
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Header — Row A: Identity + Mode */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 text-white p-3"><Building2 className="h-7 w-7" /></div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{ZIONS_AGENCY.name} — Employee Portal</h1>
              <p className="text-slate-600 text-sm">
                Owner: {ZIONS_AGENCY.ownerName} · Provider #{ZIONS_AGENCY.providerNumber} · {ZIONS_AGENCY.county} County
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 shadow-sm">
              <span className={`text-xs font-semibold ${liveMode ? "text-emerald-600" : "text-slate-400"}`}>Live</span>
              <Switch
                checked={!liveMode}
                onCheckedChange={(v) => setLiveMode(!v)}
                aria-label="Toggle demo mode"
                className="data-[state=checked]:bg-amber-500 data-[state=unchecked]:bg-emerald-600 [&>span]:bg-white [&>span]:shadow-md [&>span]:ring-1 [&>span]:ring-slate-300"
              />
              <span className={`text-xs font-semibold ${!liveMode ? "text-amber-600" : "text-slate-400"}`}>Demo</span>
            </div>
            {!liveMode && <span className="text-xs text-slate-500 hidden md:inline">Sample data shown</span>}
          </div>
        </div>

        {/* Header — Row B: Admin Toolbar */}
        <div className="rounded-xl border border-slate-200 bg-white/70 backdrop-blur px-3 py-2 shadow-sm flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 pr-2 border-r border-slate-200 mr-1">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Admin</span>
          </div>
          <Button asChild variant="default" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Link to="/employee-records?action=add" title="Onboard a brand-new caregiver to the agency roster">
              <UserPlus className="h-4 w-4 mr-1" /> + New Hire
            </Link>
          </Button>
          <FormsLibraryDrawer />
          <ZionsNotificationBell />
          <div className="ml-auto">
            <Button asChild variant="ghost" size="sm" className="text-slate-600">
              <Link to="/agency/zions-caregivers"><ArrowLeft className="h-4 w-4 mr-1" /> Back to Zion's</Link>
            </Button>
          </div>
        </div>

        {/* Employee Picker — drives auto-populate across wizard steps */}
        <ZionsEmployeePicker
          employee={employee}
          allEmployees={allEmployees}
          onChange={setEmployeeId}
          isDemo={isDemo}
        />


        {/* Wizard */}
        <ESSWizardChrome
          steps={STEPS}
          currentIndex={currentIndex}
          onChange={goTo}
          onPrev={() => goTo(currentIndex - 1)}
          onNext={() => goTo(currentIndex + 1)}
        >
          {/* Profile */}
          {activeId === "profile" && (
            <ZionsProfileForm
              key={`${liveMode ? "live" : "demo"}-profile-${employee?.id ?? "none"}`}
              demo={!liveMode}
              employee={employee}
              onContinue={() => goToId("schedule")}
            />
          )}

          {/* Clock In/Out — same UI as Employee Portal */}
          {activeId === "clock" && (
            <div className="space-y-4">
              <SceneHeader image={sceneClockIn} title="Clock In / Out" caption="GPS-verified shift start from any client home." />

              {/* EVV Verification panel */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-emerald-500/15 p-2 text-emerald-700">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-emerald-900 text-sm">EVV — Electronic Visit Verification</div>
                      <p className="text-xs text-emerald-800/80">21st Century Cures Act compliant · GPS + selfie + timestamp</p>
                    </div>
                  </div>
                  <Badge className="bg-emerald-600 hover:bg-emerald-600">Active on every clock-in</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3">
                  <div className="rounded-lg border border-emerald-200 bg-white p-2 text-xs flex items-center gap-2 text-slate-900">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600" /> GPS pin captured at start & end
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-white p-2 text-xs flex items-center gap-2 text-slate-900">
                    <Camera className="h-3.5 w-3.5 text-emerald-600" /> Selfie verifies caregiver
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-white p-2 text-xs flex items-center gap-2 text-slate-900">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" /> Auto-syncs to payroll & billing
                  </div>
                </div>
              </div>

              {/* How to use EVV */}
              <details className="group rounded-xl border border-sky-200 bg-sky-50 p-4">
                <summary className="cursor-pointer font-semibold text-sky-900 text-sm flex items-center justify-between gap-2 list-none [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-sky-700" /> How to use EVV
                  </span>
                  <ChevronDown className="h-4 w-4 transition-transform group-open:hidden" />
                  <ChevronUp className="h-4 w-4 transition-transform hidden group-open:block" />
                </summary>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-900 mt-2">
                  <li><span className="font-semibold text-sky-900">Pick the client</span> you're visiting from the dropdown and select the authorized service (HPC, Homemaker, NMT, etc.).</li>
                  <li><span className="font-semibold text-sky-900">Allow location access</span> when prompted. GPS is preferred — if it's unavailable, switch to Manual Address, Telephony (call-in code), or FVV (in-home device).</li>
                  <li>Tap <span className="font-semibold text-sky-900">Clock In</span> at the client's home. Your GPS pin, timestamp, and verification method are captured automatically.</li>
                  <li><span className="font-semibold text-sky-900">Review teammates' shift notes</span> for this individual and acknowledge the prior note by entering your initials and checking the "I have read and understood" box. This documents the hand-off before you begin care.</li>
                  <li>Deliver care, then return to this screen and tap <span className="font-semibold text-sky-900">Clock Out</span>. Add a short note describing what was completed.</li>
                  <li>The visit syncs to <span className="font-semibold text-sky-900">payroll, billing, and the state EVV aggregator</span> within minutes — no paper timesheet needed. Your shift note is now visible to the next caregiver, closing the hand-off loop.</li>
                </ol>
                <p className="text-[11px] text-slate-700 mt-2">
                  If you're more than 150m from the client's address, the visit is flagged (not blocked) so your QA lead can review. Always clock in <em>at</em> the home, not from your car down the street.
                </p>
              </details>


              {/* Unified Clock — Quick vs EVV in one place */}
              <ZionsUnifiedClock live={liveMode} />

              <details className="rounded-lg border border-blue-100 bg-blue-50/40 p-3">
                <summary className="text-sm font-medium text-blue-900 cursor-pointer">How it works — step-by-step walkthrough</summary>
              </details>
            </div>
          )}

          {/* Schedule — Advanced Scheduling + AI Caregiver Matcher */}
          {activeId === "schedule" && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">Advanced Scheduling</h2>
                  <p className="text-slate-600 mt-1 text-sm">
                    Drag-and-drop shifts, apply templates, and use AI to auto-fill open positions
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button asChild>
                    <Link to="/match">
                      <Sparkles className="h-4 w-4" />
                      Open AI Caregiver Matcher
                    </Link>
                  </Button>
                  <Button variant="outline" onClick={() => goToId("clock")}>Continue</Button>
                </div>
              </div>
              <AdvancedScheduler />
            </div>
          )}

          {/* Log Visit — HPC / Transport / MAR */}
          {activeId === "logvisit" && (
            <Tabs value={visitTab} onValueChange={setVisitTab}>
              <TabsList className="grid grid-cols-3 w-full h-auto">
                <TabsTrigger value="hpc" className="flex-col py-3 gap-1"><FileSpreadsheet className="h-5 w-5 text-blue-600" /><span className="text-xs">HPC Log</span></TabsTrigger>
                <TabsTrigger value="transport" className="flex-col py-3 gap-1"><Car className="h-5 w-5 text-sky-600" /><span className="text-xs">Mileage / Transport</span></TabsTrigger>
                <TabsTrigger value="mar" className="flex-col py-3 gap-1"><Pill className="h-5 w-5 text-rose-600" /><span className="text-xs">MAR / TAR</span></TabsTrigger>
              </TabsList>
              <TabsContent value="hpc" className="mt-4"><SceneHeader image={sceneHPC} title="HPC Daily Log" caption="Tap tasks, timestamps auto-attach, sign & submit." /><ZionsHPCLogForm key={liveMode ? "live-hpc" : "demo-hpc"} demo={!liveMode} /></TabsContent>
              <TabsContent value="transport" className="mt-4"><SceneHeader image={sceneTransport} title="Mileage & Transportation Log" caption="Odometer in/out auto-calculates miles for billing & reimbursement." /><ZionsTransportLogForm key={liveMode ? "live-trip" : "demo-trip"} demo={!liveMode} /></TabsContent>
              <TabsContent value="mar" className="mt-4"><SceneHeader image={sceneMAR} title="MAR / TAR" caption="Med-pass with signature — no paper required." /><ZionsMARForm key={liveMode ? "live-mar" : "demo-mar"} demo={!liveMode} /></TabsContent>
            </Tabs>
          )}

          {/* Incident */}
          {activeId === "incident" && (
            <ZionsIncidentForm
              key={liveMode ? "live-incident" : "demo-incident"}
              demo={!liveMode}
              onContinue={() => goToId("forms")}
            />
          )}

          {/* Forms */}
          {activeId === "forms" && (
            <ZionsSignOffsForm
              key={liveMode ? "live-signoffs" : "demo-signoffs"}
              demo={!liveMode}
              onContinue={() => goToId("requests")}
            />
          )}

          {/* Requests & Inbox — PTO, Shift Swap, Documents, Announcements */}
          {activeId === "requests" && (
            <ZionsRequestsHub
              key={liveMode ? "live-requests" : "demo-requests"}
              demo={!liveMode}
              onContinue={() => goToId("pay")}
              onJumpToIncident={() => goToId("incident")}
              onJumpToMileage={() => { goToId("logvisit"); setVisitTab("transport"); }}
            />
          )}



          {/* Pay */}
          {activeId === "pay" && (
            <ZionsPayDocumentsForm
              key={`${liveMode ? "live" : "demo"}-pay-${employee?.id ?? "none"}`}
              demo={!liveMode}
              employee={employee}
              onContinue={() => goToId("profile")}
            />
          )}
        </ESSWizardChrome>
      </div>
    </div>
  );
}

/* ---------- helpers ---------- */

function SceneHeader({ image, title, caption }: { image: string; title: string; caption: string }) {
  return (
    <Card className="overflow-hidden border-blue-100">
      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr]">
        <div className="aspect-[4/3] md:aspect-auto bg-slate-100 overflow-hidden">
          <img src={image} alt={title} loading="lazy" className="w-full h-full object-cover" />
        </div>
        <div className="p-4 flex flex-col justify-center text-slate-900">
          <div className="font-semibold">{title}</div>
          <p className="text-sm mt-1 text-slate-600">{caption}</p>
        </div>
      </div>
    </Card>
  );
}

function PlaceholderCard({
  image, title, bullets, cta, onCta, live = false,
}: { image: string; title: string; bullets: string[]; cta: string; onCta: () => void; live?: boolean }) {
  return (
    <Card className="overflow-hidden border-blue-200 bg-white">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
          <img src={image} alt={title} loading="lazy" className="w-full h-full object-cover" />
        </div>
        <CardContent className="p-5 flex flex-col justify-center gap-3 bg-white">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          {live ? (
            <p className="text-sm text-slate-600 italic">
              No entries yet — your real {title.toLowerCase()} records will appear here once added.
            </p>
          ) : (
            <ul className="space-y-1.5 text-sm text-slate-800 font-medium">
              {bullets.map((b, i) => (
                <li key={i} className="flex gap-2"><span className="text-blue-600">•</span><span>{b}</span></li>
              ))}
            </ul>
          )}
          <Button onClick={onCta} className="bg-blue-600 hover:bg-blue-700 text-white self-start mt-1">{cta}</Button>
        </CardContent>
      </div>
    </Card>
  );
}
