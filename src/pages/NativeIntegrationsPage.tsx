import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  Plug, CheckCircle, AlertTriangle, RefreshCw, Clock,
  ArrowRight, Settings, Activity, Zap, FileText
} from "lucide-react";

interface Integration {
  id: string;
  name: string;
  provider: string;
  status: "connected" | "syncing" | "error" | "disconnected";
  lastSync: string;
  nextSync: string;
  recordsSynced: number;
  syncHealth: number;
  features: string[];
  logo: string;
}

const INTEGRATIONS: Integration[] = [
  {
    id: "qb", name: "QuickBooks Online", provider: "Intuit",
    status: "connected", lastSync: "Apr 11, 2026 8:42 AM", nextSync: "Apr 11, 2026 9:42 AM",
    recordsSynced: 1247, syncHealth: 99.8,
    features: ["Time Activities API", "Employee Sync", "Payroll Export", "Expense Import"],
    logo: "📊"
  },
  {
    id: "gusto", name: "Gusto Payroll", provider: "Gusto",
    status: "connected", lastSync: "Apr 11, 2026 7:30 AM", nextSync: "Apr 11, 2026 8:30 AM",
    recordsSynced: 856, syncHealth: 100,
    features: ["Employee Sync", "Payroll Runs", "Benefits Data", "Tax Documents"],
    logo: "💰"
  },
  {
    id: "adp", name: "ADP Workforce Now", provider: "ADP",
    status: "connected", lastSync: "Apr 11, 2026 6:00 AM", nextSync: "Apr 11, 2026 12:00 PM",
    recordsSynced: 2100, syncHealth: 97.2,
    features: ["Employee Records", "Time & Attendance", "Payroll Processing", "Benefits Sync"],
    logo: "🏢"
  },
  {
    id: "paychex", name: "Paychex Flex", provider: "Paychex",
    status: "connected", lastSync: "Apr 10, 2026 11:00 PM", nextSync: "Apr 11, 2026 11:00 PM",
    recordsSynced: 430, syncHealth: 95.0,
    features: ["Payroll Data", "Employee Onboarding", "Tax Filing", "HR Services"],
    logo: "📋"
  },
];

const SYNC_LOG = [
  { time: "8:42 AM", integration: "QuickBooks", action: "Synced 24 time activities", status: "success" },
  { time: "8:40 AM", integration: "QuickBooks", action: "Pulled 3 new expense entries", status: "success" },
  { time: "7:30 AM", integration: "Gusto", action: "Synced 24 employee records", status: "success" },
  { time: "7:28 AM", integration: "Gusto", action: "Updated 2 benefit elections", status: "success" },
  { time: "6:00 AM", integration: "ADP", action: "Synced 156 time entries", status: "success" },
  { time: "5:58 AM", integration: "ADP", action: "Failed to sync 2 records (retrying)", status: "warning" },
  { time: "11:00 PM", integration: "Paychex", action: "Daily payroll sync completed", status: "success" },
];

export default function NativeIntegrationsPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <Plug className="h-7 w-7 text-sky-400" /> Native Integrations
        </h1>
        <p className="text-muted-foreground mt-1">Live API connections — QuickBooks, Gusto, ADP & Paychex</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Connected", value: "4/4", icon: CheckCircle, color: "text-emerald-400" },
          { label: "Records Synced", value: "4,633", icon: RefreshCw, color: "text-sky-400" },
          { label: "Avg Sync Health", value: "98.0%", icon: Activity, color: "text-emerald-400" },
          { label: "Last Sync", value: "17 min ago", icon: Clock, color: "text-amber-400" },
        ].map(c => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <c.icon className={`h-4 w-4 ${c.color}`} /> {c.label}
              </div>
              <div className="text-xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Integrations</TabsTrigger>
          <TabsTrigger value="sync-log">Sync Log</TabsTrigger>
          <TabsTrigger value="mapping">Data Mapping</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {INTEGRATIONS.map(int => (
            <Card key={int.id}>
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex gap-4">
                    <div className="text-3xl">{int.logo}</div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-lg">{int.name}</span>
                        <Badge className="bg-emerald-500/20 text-emerald-400">
                          <CheckCircle className="h-3 w-3 mr-1" /> Live
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Provider: {int.provider}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {int.features.map(f => (
                          <Badge key={f} variant="secondary" className="text-xs">{f}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 min-w-[220px]">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Sync Health</span>
                      <span className={int.syncHealth >= 99 ? "text-emerald-400" : "text-amber-400"}>{int.syncHealth}%</span>
                    </div>
                    <Progress value={int.syncHealth} className="h-2" />
                    <p className="text-xs text-muted-foreground">Records: {int.recordsSynced.toLocaleString()} · Last: {int.lastSync}</p>
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" variant="outline" className="gap-1" onClick={() => toast.success(`${int.name} sync triggered`)}>
                        <RefreshCw className="h-3 w-3" /> Sync Now
                      </Button>
                      <Button size="sm" variant="outline" className="gap-1">
                        <Settings className="h-3 w-3" /> Configure
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="sync-log" className="space-y-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-sky-400" /> Real-Time Sync Log</CardTitle>
              <CardDescription>Today's synchronization activity across all integrations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {SYNC_LOG.map((log, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30">
                    {log.status === "success" ? <CheckCircle className="h-4 w-4 text-emerald-400" /> : <AlertTriangle className="h-4 w-4 text-amber-400" />}
                    <span className="text-xs text-muted-foreground w-16">{log.time}</span>
                    <Badge variant="secondary" className="text-xs">{log.integration}</Badge>
                    <span className="text-sm">{log.action}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mapping" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Zap className="h-5 w-5 text-amber-400" /> Field Mapping</CardTitle>
              <CardDescription>Map FocusOS fields to external system fields</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground text-left">
                      <th className="py-2 pr-4">FocusOS Field</th>
                      <th className="py-2 pr-4 text-center"><ArrowRight className="h-4 w-4 inline" /></th>
                      <th className="py-2 pr-4">QuickBooks</th>
                      <th className="py-2 pr-4">Gusto</th>
                      <th className="py-2 pr-4">ADP</th>
                      <th className="py-2">Paychex</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { fos: "Employee ID", qb: "Vendor ID", gusto: "Employee UUID", adp: "Worker ID", paychex: "Employee #" },
                      { fos: "Clock-In Time", qb: "Time Activity Start", gusto: "Timecard Entry", adp: "Punch In", paychex: "Time Entry" },
                      { fos: "Clock-Out Time", qb: "Time Activity End", gusto: "Timecard Exit", adp: "Punch Out", paychex: "Time Exit" },
                      { fos: "Service Code", qb: "Service Item", gusto: "Earning Code", adp: "Pay Code", paychex: "Earning Type" },
                      { fos: "Hours Worked", qb: "Hours", gusto: "Hours", adp: "Hours", paychex: "Hours" },
                      { fos: "Hourly Rate", qb: "Hourly Rate", gusto: "Comp Rate", adp: "Rate Amount", paychex: "Pay Rate" },
                    ].map(row => (
                      <tr key={row.fos} className="border-b border-border/40">
                        <td className="py-2 pr-4 font-medium">{row.fos}</td>
                        <td className="py-2 pr-4 text-center"><ArrowRight className="h-3 w-3 inline text-muted-foreground" /></td>
                        <td className="py-2 pr-4"><code className="text-xs bg-muted px-1 rounded">{row.qb}</code></td>
                        <td className="py-2 pr-4"><code className="text-xs bg-muted px-1 rounded">{row.gusto}</code></td>
                        <td className="py-2 pr-4"><code className="text-xs bg-muted px-1 rounded">{row.adp}</code></td>
                        <td className="py-2"><code className="text-xs bg-muted px-1 rounded">{row.paychex}</code></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
