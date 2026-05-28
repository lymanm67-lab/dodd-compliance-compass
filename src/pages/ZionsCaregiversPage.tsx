import { useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Clock, FileSpreadsheet, Car, Pill, Video, ArrowRight, Sparkles } from "lucide-react";
import { ZionsClockInWalkthrough } from "@/components/zions/ZionsClockInWalkthrough";
import { DemoTimeClock } from "@/components/employee-portal/DemoTimeClock";
import { ZionsHPCLogForm } from "@/components/zions/ZionsHPCLogForm";
import { ZionsTransportLogForm } from "@/components/zions/ZionsTransportLogForm";
import { ZionsMARForm } from "@/components/zions/ZionsMARForm";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";

import sceneClockIn from "@/assets/zions/scene-clockin.jpg";
import sceneHPC from "@/assets/zions/scene-hpc.jpg";
import sceneTransport from "@/assets/zions/scene-transport.jpg";
import sceneMAR from "@/assets/zions/scene-mar.jpg";

const SCENES: { id: string; label: string; caption: string; image: string }[] = [
  { id: "clockin", label: "Clock In On-Site", caption: "GPS-verified shift start from any client home.", image: sceneClockIn },
  { id: "hpc", label: "HPC Daily Log", caption: "Tap tasks, timestamps auto-attach, sign & submit.", image: sceneHPC },
  { id: "transport", label: "Transport Log", caption: "Live mileage capture from pickup to drop-off.", image: sceneTransport },
  { id: "mar", label: "MAR / TAR", caption: "Med-pass with signature — no paper required.", image: sceneMAR },
];

export default function ZionsCaregiversPage() {
  const [tab, setTab] = useState("clockin");
  const tabsRef = useRef<HTMLDivElement>(null);

  const jumpTo = (id: string) => {
    setTab(id);
    requestAnimationFrame(() => {
      tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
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
        </header>

        {/* Employee Portal CTA — guided 7-step walkthrough */}
        <Card className="overflow-hidden border-blue-300 bg-gradient-to-r from-blue-600 to-sky-600 text-white">
          <CardContent className="p-5 flex flex-col md:flex-row md:items-center gap-4">
            <div className="rounded-xl bg-white/15 p-3"><Sparkles className="h-6 w-6" /></div>
            <div className="flex-1">
              <div className="font-semibold text-lg">New: Zion's Employee Portal</div>
              <p className="text-sm text-blue-50">A guided 7-step walkthrough — Profile, Clock In, Schedule, Log Visit, Incidents, Forms, Pay — just like the FocusOS Employee Portal but branded for Zion's.</p>
            </div>
            <Button asChild size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50">
              <Link to="/agency/zions-caregivers/portal">Open Portal <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </CardContent>
        </Card>

        {/* Scenes strip — AI-generated mockups + jump to live form */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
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

        {/* Tabs */}
        <div ref={tabsRef}>
          <Tabs value={tab} onValueChange={setTab} className="w-full">
            <TabsList className="grid grid-cols-4 w-full h-auto">
              <TabsTrigger value="clockin" className="flex-col py-3 gap-1"><Clock className="h-5 w-5 text-blue-600" /><span className="text-xs">Clock In/Out</span></TabsTrigger>
              <TabsTrigger value="hpc" className="flex-col py-3 gap-1"><FileSpreadsheet className="h-5 w-5 text-blue-600" /><span className="text-xs">HPC Log</span></TabsTrigger>
              <TabsTrigger value="transport" className="flex-col py-3 gap-1"><Car className="h-5 w-5 text-sky-600" /><span className="text-xs">Transport</span></TabsTrigger>
              <TabsTrigger value="mar" className="flex-col py-3 gap-1"><Pill className="h-5 w-5 text-rose-600" /><span className="text-xs">MAR / TAR</span></TabsTrigger>
            </TabsList>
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
