import { useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Building2,
  Clock,
  FileSpreadsheet,
  Car,
  Pill,
  Video,
  ArrowRight,
  Sparkles,
  UserPlus,
  Upload,
  Wallet,
  CalendarDays,
  BarChart3,
  Library,
  FlaskConical,
  Radio,
} from "lucide-react";
import { ZionsClockInWalkthrough } from "@/components/zions/ZionsClockInWalkthrough";
import { DemoTimeClock } from "@/components/employee-portal/DemoTimeClock";
import { ZionsHPCLogForm } from "@/components/zions/ZionsHPCLogForm";
import { ZionsTransportLogForm } from "@/components/zions/ZionsTransportLogForm";
import { ZionsMARForm } from "@/components/zions/ZionsMARForm";
import { ZionsInstallCard } from "@/components/zions/ZionsInstallCard";
import { ZionsNotificationsPanel } from "@/components/zions/ZionsNotificationsPanel";
import { FormsLibraryDrawer } from "@/components/zions/FormsLibraryDrawer";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";
import { useDemo } from "@/contexts/DemoContext";

import sceneClockIn from "@/assets/zions/scene-clockin.jpg";
import sceneHPC from "@/assets/zions/scene-hpc.jpg";
import sceneTransport from "@/assets/zions/scene-transport.jpg";
import sceneMAR from "@/assets/zions/scene-mar.jpg";
import sceneAddEmployees from "@/assets/zions/scene-add-employees.jpg";

const SCENES: { id: string; label: string; caption: string; image: string }[] = [
  { id: "employees", label: "Add Employees", caption: "Invite staff, upload CSV roster, connect payroll.", image: sceneAddEmployees },
  { id: "clockin", label: "Clock In On-Site", caption: "GPS-verified shift start from any client home.", image: sceneClockIn },
  { id: "hpc", label: "HPC Daily Log", caption: "Tap tasks, timestamps auto-attach, sign & submit.", image: sceneHPC },
  { id: "transport", label: "Transport Log", caption: "Live mileage capture from pickup to drop-off.", image: sceneTransport },
  { id: "mar", label: "MAR / TAR", caption: "Med-pass with signature — no paper required.", image: sceneMAR },
];

const SETUP_STEPS: {
  icon: typeof UserPlus;
  title: string;
  steps: string[];
  cta: string;
  href: string;
}[] = [
  {
    icon: UserPlus,
    title: "Add an employee",
    steps: [
      "Open Employee Records.",
      "Click 'Add Employee' and enter name, role, email, and hire date.",
      "Send the portal invite — they'll set their password and clock in from any phone.",
    ],
    cta: "Open Employee Records",
    href: "/employee-records",
  },
  {
    icon: Upload,
    title: "Upload employee roster (CSV)",
    steps: [
      "Open Employee Records → click 'Import CSV'.",
      "Download the template, fill in your staff, save as .csv.",
      "Drop the file to bulk-create accounts and assign roles.",
    ],
    cta: "Bulk import staff",
    href: "/employee-records",
  },
  {
    icon: Wallet,
    title: "Connect payroll",
    steps: [
      "Open Payroll Integrations.",
      "Connect QuickBooks, Gusto, or your provider with one click.",
      "Approved timesheets sync automatically — no double-entry.",
    ],
    cta: "Set up payroll",
    href: "/payroll-integrations",
  },
  {
    icon: CalendarDays,
    title: "Set up the schedule",
    steps: [
      "Open Scheduling.",
      "Drag staff onto the 7-day grid for each individual served.",
      "Staff see their shifts in the portal and get reminders before clock-in.",
    ],
    cta: "Build the schedule",
    href: "/scheduling",
  },
];

export default function ZionsCaregiversPage() {
  const [tab, setTab] = useState("clockin");
  const tabsRef = useRef<HTMLDivElement>(null);
  const { isDemoMode, toggleDemoMode } = useDemo();

  const jumpTo = (id: string) => {
    setTab(id);
    requestAnimationFrame(() => {
      tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className="force-light-theme min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <Helmet>
        <title>Zion's Caregivers — Paperless Field Module | FocusOS</title>
        <meta name="description" content="Branded mobile clock-in, HPC, Transportation, and MAR/TAR forms for Zion's Caregivers LLC. Scan paper forms or document directly from any phone." />
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 text-white p-3"><Building2 className="h-7 w-7" /></div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{ZIONS_AGENCY.name}</h1>
              <p className="text-slate-600 text-sm">
                Owner: {ZIONS_AGENCY.ownerName} · Provider #{ZIONS_AGENCY.providerNumber} · {ZIONS_AGENCY.county} County · {ZIONS_AGENCY.address}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 shadow-sm">
              <span className={`text-xs font-semibold ${!isDemoMode ? "text-emerald-600" : "text-slate-400"}`}>Live</span>
              <Switch
                checked={isDemoMode}
                onCheckedChange={toggleDemoMode}
                aria-label="Toggle demo mode"
                className="data-[state=checked]:bg-amber-500 data-[state=unchecked]:bg-emerald-600 [&>span]:bg-white [&>span]:shadow-md [&>span]:ring-1 [&>span]:ring-slate-300"
              />
              <span className={`text-xs font-semibold ${isDemoMode ? "text-amber-600" : "text-slate-400"}`}>Demo</span>
            </div>
            {isDemoMode && <span className="text-xs text-slate-500 hidden sm:inline">Sample data shown</span>}
          </div>
        </header>

        {/* Employee Portal CTA — guided 7-step walkthrough */}
        <Card className="overflow-hidden border-blue-300 bg-gradient-to-r from-blue-600 to-sky-600 text-white">
          <CardContent className="p-5 flex flex-col md:flex-row md:items-center gap-4">
            <div className="rounded-xl bg-white/15 p-3"><Sparkles className="h-6 w-6" /></div>
            <div className="flex-1">
              <div className="font-semibold text-lg">New: Zion's Employee Portal</div>
              <p className="text-sm text-blue-50">A guided 8-step walkthrough — Profile, Schedule, Clock In, Log Visit, Incidents, Forms, Requests & Inbox, Pay — just like the FocusOS Employee Portal but branded for Zion's.</p>
            </div>
            <Button asChild size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50">
              <Link to="/agency/zions-caregivers/portal">Open Portal <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </CardContent>
        </Card>

        {/* Scenes strip — AI-generated mockups + jump to live form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SCENES.map((s) => (
            <Card key={s.id} className="overflow-hidden border-blue-200 bg-white hover:border-blue-400 transition-colors flex flex-col">
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={s.image}
                  alt={`Zion's Caregivers — ${s.label}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-3 flex flex-col gap-2 flex-1 bg-white">
                <div className="text-sm font-bold text-slate-900">{s.label}</div>
                <p className="text-xs text-slate-700 flex-1">{s.caption}</p>
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white w-full shadow-sm"
                  onClick={() => jumpTo(s.id)}
                >
                  Try it live <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Install on phone */}
        <ZionsInstallCard />

        {/* Demo video */}
        <Card className="overflow-hidden border-blue-200">
          <CardContent className="p-0">
            <video
              className="w-full aspect-video bg-slate-900"
              src="/videos/zions-staff-walkthrough.mp4"
              poster="/videos/zions-staff-walkthrough-poster.jpg"
              controls
              playsInline
            />
            <div className="px-4 py-3 bg-blue-50 text-sm text-blue-900 flex items-center gap-2">
              <Video className="h-4 w-4" /> 60-second walkthrough — invite staff, clock in, document shifts, upload HPC / Transportation / MAR.
            </div>
          </CardContent>
        </Card>

        {/* Notifications for Devaner */}
        <ZionsNotificationsPanel demo={isDemoMode} />

        {/* Quick links */}
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline" className="gap-2">
            <Link to="/report-builder">
              <BarChart3 className="h-4 w-4 text-blue-600" /> Reporting Center
            </Link>
          </Button>
          <FormsLibraryDrawer />
          <Button asChild variant="outline" className="gap-2">
            <Link to="/employee-records">
              <Library className="h-4 w-4 text-slate-600" /> Employee Records
            </Link>
          </Button>
        </div>

        {/* Tabs */}
        <div ref={tabsRef}>
          <Tabs value={tab} onValueChange={setTab} className="w-full">
            <TabsList className="grid grid-cols-5 w-full h-auto">
              <TabsTrigger value="employees" className="flex-col py-3 gap-1"><UserPlus className="h-5 w-5 text-emerald-600" /><span className="text-xs">Add Employees</span></TabsTrigger>
              <TabsTrigger value="clockin" className="flex-col py-3 gap-1"><Clock className="h-5 w-5 text-blue-600" /><span className="text-xs">Clock In/Out</span></TabsTrigger>
              <TabsTrigger value="hpc" className="flex-col py-3 gap-1"><FileSpreadsheet className="h-5 w-5 text-blue-600" /><span className="text-xs">HPC Log</span></TabsTrigger>
              <TabsTrigger value="transport" className="flex-col py-3 gap-1"><Car className="h-5 w-5 text-sky-600" /><span className="text-xs">Transport</span></TabsTrigger>
              <TabsTrigger value="mar" className="flex-col py-3 gap-1"><Pill className="h-5 w-5 text-rose-600" /><span className="text-xs">MAR / TAR</span></TabsTrigger>
            </TabsList>
            <TabsContent value="employees" className="mt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SETUP_STEPS.map(({ icon: Icon, title, steps, cta, href }) => (
                  <Card key={title} className="border-emerald-200 bg-white">
                    <CardContent className="p-5 flex flex-col gap-3 h-full">
                      <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-emerald-100 p-2"><Icon className="h-5 w-5 text-emerald-700" /></div>
                        <div className="font-semibold text-slate-900">{title}</div>
                      </div>
                      <ol className="space-y-2 flex-1">
                        {steps.map((s, i) => (
                          <li key={i} className="flex gap-2 text-sm text-slate-700">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px]">{i + 1}</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                      <Button asChild size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white w-full mt-2">
                        <Link to={href}>{cta} <ArrowRight className="h-3.5 w-3.5 ml-1" /></Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="clockin" className="mt-6 space-y-6">
              <DemoTimeClock />
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">How it works — 6-step walkthrough</h3>
                <ZionsClockInWalkthrough />
              </div>
            </TabsContent>
            <TabsContent value="hpc" className="mt-6"><ZionsHPCLogForm /></TabsContent>
            <TabsContent value="transport" className="mt-6"><ZionsTransportLogForm /></TabsContent>
            <TabsContent value="mar" className="mt-6"><ZionsMARForm /></TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
