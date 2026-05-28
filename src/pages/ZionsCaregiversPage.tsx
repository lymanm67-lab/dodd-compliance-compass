import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Clock, FileSpreadsheet, Car, Pill, Video } from "lucide-react";
import { ZionsClockInWalkthrough } from "@/components/zions/ZionsClockInWalkthrough";
import { ZionsHPCLogForm } from "@/components/zions/ZionsHPCLogForm";
import { ZionsTransportLogForm } from "@/components/zions/ZionsTransportLogForm";
import { ZionsMARForm } from "@/components/zions/ZionsMARForm";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";

export default function ZionsCaregiversPage() {
  const [tab, setTab] = useState("clockin");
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

        {/* Demo video */}
        <Card className="overflow-hidden border-blue-200">
          <CardContent className="p-0">
            <video
              className="w-full aspect-video bg-slate-900"
              src="/videos/zions-staff-walkthrough.mp4"
              poster="/placeholder.svg"
              controls
              playsInline
            />
            <div className="px-4 py-3 bg-blue-50 text-sm text-blue-900 flex items-center gap-2">
              <Video className="h-4 w-4" /> 60-second walkthrough — invite staff, clock in, document shifts, upload HPC / Transportation / MAR.
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid grid-cols-4 w-full h-auto">
            <TabsTrigger value="clockin" className="flex-col py-3 gap-1"><Clock className="h-5 w-5 text-blue-600" /><span className="text-xs">Clock In/Out</span></TabsTrigger>
            <TabsTrigger value="hpc" className="flex-col py-3 gap-1"><FileSpreadsheet className="h-5 w-5 text-blue-600" /><span className="text-xs">HPC Log</span></TabsTrigger>
            <TabsTrigger value="transport" className="flex-col py-3 gap-1"><Car className="h-5 w-5 text-sky-600" /><span className="text-xs">Transport</span></TabsTrigger>
            <TabsTrigger value="mar" className="flex-col py-3 gap-1"><Pill className="h-5 w-5 text-rose-600" /><span className="text-xs">MAR / TAR</span></TabsTrigger>
          </TabsList>
          <TabsContent value="clockin" className="mt-6"><ZionsClockInWalkthrough /></TabsContent>
          <TabsContent value="hpc" className="mt-6"><ZionsHPCLogForm /></TabsContent>
          <TabsContent value="transport" className="mt-6"><ZionsTransportLogForm /></TabsContent>
          <TabsContent value="mar" className="mt-6"><ZionsMARForm /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
