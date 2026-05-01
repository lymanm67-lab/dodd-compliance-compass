import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  MapPin,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Shield,
  FileText,
  Users,
  Building2,
  Search,
  Globe,
  Zap,
  Star,
  TrendingUp,
} from "lucide-react";
import { STATE_CONFIGS, getActiveStates, getComingSoonStates, getPlannedStates, type StateConfig } from "@/constants/stateConfigs";
import { DemoDataBadge } from "@/components/DemoDataBadge";

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  active: { label: "Active", color: "bg-green-500/10 text-green-700 dark:text-green-400", icon: <CheckCircle2 className="h-3 w-3" /> },
  coming_soon: { label: "Coming Soon", color: "bg-blue-500/10 text-blue-700 dark:text-blue-400", icon: <Clock className="h-3 w-3" /> },
  planned: { label: "Planned", color: "bg-amber-500/10 text-amber-700 dark:text-amber-400", icon: <AlertTriangle className="h-3 w-3" /> },
  researching: { label: "Researching", color: "bg-muted text-muted-foreground", icon: <Search className="h-3 w-3" /> },
};

interface ComplianceModule {
  name: string;
  description: string;
  stateSupport: Record<string, "full" | "partial" | "planned" | "none">;
}

const COMPLIANCE_MODULES: ComplianceModule[] = [
  { name: "EVV Integration", description: "Electronic Visit Verification with GPS", stateSupport: { OH: "full", IN: "full", PA: "partial", MI: "partial", KY: "planned", WV: "planned" } },
  { name: "Billing & Claims", description: "MCO billing and 837P generation", stateSupport: { OH: "full", IN: "partial", PA: "partial", MI: "planned", KY: "planned", WV: "planned" } },
  { name: "Staff Certifications", description: "Credential tracking and renewal alerts", stateSupport: { OH: "full", IN: "full", PA: "full", MI: "full", KY: "partial", WV: "partial" } },
  { name: "Regulatory Compliance", description: "State-specific rule monitoring", stateSupport: { OH: "full", IN: "full", PA: "partial", MI: "partial", KY: "planned", WV: "planned" } },
  { name: "Waiver Management", description: "Service authorization and ISP tracking", stateSupport: { OH: "full", IN: "partial", PA: "planned", MI: "planned", KY: "planned", WV: "planned" } },
  { name: "Provider Enrollment", description: "State-specific enrollment workflows", stateSupport: { OH: "full", IN: "full", PA: "partial", MI: "planned", KY: "planned", WV: "planned" } },
];

const supportColors: Record<string, string> = {
  full: "bg-green-500",
  partial: "bg-amber-500",
  planned: "bg-blue-500",
  none: "bg-muted",
};

const STATE_DETAILS: Record<string, { mcos: string[]; waivers: string[]; keyDiffs: string[] }> = {
  IN: {
    mcos: ["Anthem", "CareSource Indiana", "Managed Health Services", "MDwise"],
    waivers: ["CIH Waiver", "Family Supports Waiver", "A&D Waiver"],
    keyDiffs: ["Case Manager (vs Service Coordinator)", "DDRS Provider Enrollment (vs DODD Certification)", "FSSA/OMPP Billing (vs ODM)"],
  },
  KY: {
    mcos: ["Aetna Better Health", "Humana CareSource", "Anthem KY", "WellCare KY"],
    waivers: ["SCL Waiver", "Michelle P Waiver", "HCB Waiver"],
    keyDiffs: ["DBHDID oversight (vs DODD)", "DMS Medicaid (vs ODM)", "KAR regulations (vs OAC)"],
  },
  PA: {
    mcos: ["AmeriHealth Caritas", "Highmark Wholecare", "UPMC Community HealthChoices"],
    waivers: ["Consolidated Waiver", "Community Living Waiver", "P/FDS Waiver"],
    keyDiffs: ["ODP oversight (vs DODD)", "PROMISe billing system", "55 Pa. Code regulations"],
  },
  MI: {
    mcos: ["Molina Michigan", "Meridian Health Plan", "Priority Health", "HAP Empowered"],
    waivers: ["HSW Waiver", "CWP Waiver", "Children's Waiver"],
    keyDiffs: ["MDHHS oversight (vs DODD)", "CHAMPS billing system", "MAC regulations"],
  },
};

export default function MultiStateHubPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const allStates = Object.values(STATE_CONFIGS);
  const activeStates = getActiveStates();
  const comingSoon = getComingSoonStates();
  const planned = getPlannedStates();

  const totalWaitlist = allStates.reduce((sum, s) => sum + (s.waitlistCount || 0), 0);

  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      <DemoDataBadge className="mb-4" />
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Globe className="h-7 w-7 text-primary" />
            Multi-State Hub
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage compliance across {allStates.length} states with state-specific regulatory modules
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="bg-green-50 dark:bg-green-900/20">
            {activeStates.length} Active
          </Badge>
          <Badge variant="outline">{comingSoon.length} Coming Soon</Badge>
          <Badge variant="outline">{totalWaitlist} on Waitlist</Badge>
        </div>
      </div>

      {/* State Coverage Map */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {allStates.sort((a, b) => (b.similarityToOhio || 0) - (a.similarityToOhio || 0)).map(state => {
          const cfg = statusConfig[state.status];
          return (
            <Card key={state.code} className={state.status === "active" ? "border-primary/30 bg-primary/5" : ""}>
              <CardContent className="pt-4 pb-3 text-center">
                <div className="text-3xl font-bold mb-1">{state.code}</div>
                <p className="text-sm font-medium">{state.name}</p>
                <Badge className={`${cfg.color} mt-2 text-[10px]`}>
                  {cfg.icon}
                  <span className="ml-1">{cfg.label}</span>
                </Badge>
                {state.similarityToOhio && state.code !== "OH" && (
                  <p className="text-xs text-muted-foreground mt-1">{state.similarityToOhio}% aligned</p>
                )}
                {state.waitlistCount && (
                  <p className="text-xs text-muted-foreground">{state.waitlistCount} waiting</p>
                )}
                {state.launchDate && (
                  <p className="text-xs font-medium text-primary mt-1">{state.launchDate}</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="matrix" className="space-y-4">
        <TabsList>
          <TabsTrigger value="matrix">Feature Matrix</TabsTrigger>
          <TabsTrigger value="indiana">Indiana</TabsTrigger>
          <TabsTrigger value="kentucky">Kentucky</TabsTrigger>
          <TabsTrigger value="pennsylvania">Pennsylvania</TabsTrigger>
          <TabsTrigger value="michigan">Michigan</TabsTrigger>
        </TabsList>

        {/* Feature Matrix */}
        <TabsContent value="matrix">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Compliance Module Support by State</CardTitle>
              <CardDescription>Feature coverage across all supported and planned states</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 pr-4 font-medium">Module</th>
                      {allStates.map(s => (
                        <th key={s.code} className="text-center px-3 py-2 font-medium">{s.code}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {COMPLIANCE_MODULES.map(mod => (
                      <tr key={mod.name} className="border-b last:border-0">
                        <td className="py-3 pr-4">
                          <p className="font-medium">{mod.name}</p>
                          <p className="text-xs text-muted-foreground">{mod.description}</p>
                        </td>
                        {allStates.map(s => {
                          const support = mod.stateSupport[s.code] || "none";
                          return (
                            <td key={s.code} className="text-center px-3">
                              <div className={`w-4 h-4 rounded-full mx-auto ${supportColors[support]}`}
                                title={support} />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex gap-4 mt-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-green-500" /> Full</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-amber-500" /> Partial</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-blue-500" /> Planned</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-muted" /> N/A</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* State Detail Tabs */}
        {(["IN", "KY", "PA", "MI"] as const).map(code => {
          const state = STATE_CONFIGS[code];
          const details = STATE_DETAILS[code];
          if (!state || !details) return null;
          return (
            <TabsContent key={code} value={code === "IN" ? "indiana" : code === "KY" ? "kentucky" : code === "PA" ? "pennsylvania" : "michigan"}>
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      {state.name} Compliance Module
                    </CardTitle>
                    <CardDescription>
                      {state.regulatoryBody} ({state.regulatoryAcronym}) • {state.medicaidAgency}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Badge className={statusConfig[state.status].color}>
                        {statusConfig[state.status].icon}
                        <span className="ml-1">{statusConfig[state.status].label}</span>
                      </Badge>
                      {state.launchDate && <Badge variant="outline">Launch: {state.launchDate}</Badge>}
                      {state.similarityToOhio && <Badge variant="outline">{state.similarityToOhio}% Ohio alignment</Badge>}
                      {state.waitlistCount && <Badge variant="outline">{state.waitlistCount} providers waiting</Badge>}
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-1">
                            <Building2 className="h-4 w-4" />MCO Partners
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-1">
                            {details.mcos.map(mco => (
                              <div key={mco} className="flex items-center gap-2 text-sm">
                                <CheckCircle2 className="h-3 w-3 text-green-500" />
                                {mco}
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-1">
                            <FileText className="h-4 w-4" />Waiver Programs
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-1">
                            {details.waivers.map(w => (
                              <div key={w} className="flex items-center gap-2 text-sm">
                                <Shield className="h-3 w-3 text-primary" />
                                {w}
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-1">
                            <ArrowRight className="h-4 w-4" />Key Differences from Ohio
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-1">
                            {details.keyDiffs.map(d => (
                              <div key={d} className="flex items-center gap-2 text-sm">
                                <AlertTriangle className="h-3 w-3 text-amber-500" />
                                {d}
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {state.notes && (
                      <p className="text-sm text-foreground italic">{state.notes}</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
