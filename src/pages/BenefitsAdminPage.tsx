import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  Heart, Users, DollarSign, CheckCircle, Clock, AlertTriangle,
  FileText, Settings, Shield, TrendingUp, Calendar
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";

const PLANS = [
  { id: "1", name: "Medical — Blue Cross PPO", carrier: "Anthem Blue Cross", type: "Medical", employerCost: 450, employeeCost: 125, enrolled: 18, eligible: 24, tier: "Employee Only" },
  { id: "2", name: "Medical — HDHP + HSA", carrier: "Anthem Blue Cross", type: "Medical", employerCost: 325, employeeCost: 85, enrolled: 6, eligible: 24, tier: "Employee Only" },
  { id: "3", name: "Dental — Delta Dental", carrier: "Delta Dental", type: "Dental", employerCost: 35, employeeCost: 28, enrolled: 20, eligible: 24, tier: "Employee Only" },
  { id: "4", name: "Vision — VSP Choice", carrier: "VSP", type: "Vision", employerCost: 10, employeeCost: 12, enrolled: 14, eligible: 24, tier: "Employee Only" },
  { id: "5", name: "Life Insurance — Basic $50K", carrier: "MetLife", type: "Life", employerCost: 8, employeeCost: 0, enrolled: 24, eligible: 24, tier: "Employer Paid" },
  { id: "6", name: "401(k) Retirement", carrier: "Vanguard", type: "Retirement", employerCost: 0, employeeCost: 0, enrolled: 16, eligible: 24, tier: "3% Employer Match" },
];

const CARRIER_FEEDS = [
  { carrier: "Anthem Blue Cross", status: "active", lastSync: "Apr 10, 2026 8:00 AM", format: "834 EDI", nextSync: "Apr 11, 2026 8:00 AM" },
  { carrier: "Delta Dental", status: "active", lastSync: "Apr 10, 2026 7:30 AM", format: "834 EDI", nextSync: "Apr 11, 2026 7:30 AM" },
  { carrier: "VSP", status: "active", lastSync: "Apr 10, 2026 9:00 AM", format: "CSV Upload", nextSync: "Apr 11, 2026 9:00 AM" },
  { carrier: "MetLife", status: "error", lastSync: "Apr 8, 2026 8:00 AM", format: "834 EDI", nextSync: "Retry pending" },
  { carrier: "Vanguard", status: "active", lastSync: "Apr 10, 2026 6:00 AM", format: "360 Connect", nextSync: "Apr 11, 2026 6:00 AM" },
];

const fmt = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

export default function BenefitsAdminPage() {
  const [activeTab, setActiveTab] = useState("plans");

  const totalEmployerCost = PLANS.reduce((sum, p) => sum + (p.employerCost * p.enrolled), 0);

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-7xl">
      <DemoDataBadge className="mb-4" />
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <Heart className="h-7 w-7 text-rose-400" /> Benefits Administration
        </h1>
        <p className="text-muted-foreground mt-1">Manage enrollment, plans, carrier feeds & open enrollment</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Enrolled", value: "24", icon: Users, color: "text-sky-400" },
          { label: "Monthly Employer Cost", value: fmt(totalEmployerCost), icon: DollarSign, color: "text-emerald-400" },
          { label: "Active Plans", value: "6", icon: Heart, color: "text-rose-400" },
          { label: "Open Enrollment", value: "Nov 2026", icon: Calendar, color: "text-amber-400" },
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

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="plans">Plans</TabsTrigger>
          <TabsTrigger value="enrollment">Enrollment</TabsTrigger>
          <TabsTrigger value="carriers">Carrier Feeds</TabsTrigger>
          <TabsTrigger value="open-enrollment">Open Enrollment</TabsTrigger>
        </TabsList>

        <TabsContent value="plans" className="space-y-4">
          {PLANS.map(plan => (
            <Card key={plan.id}>
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{plan.name}</span>
                      <Badge variant="secondary">{plan.type}</Badge>
                    </div>
                    <p className="text-sm text-foreground">Carrier: {plan.carrier} · {plan.tier}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-6 text-right">
                    <div><p className="text-xs text-muted-foreground">Employer</p><p className="font-medium">{fmt(plan.employerCost)}/mo</p></div>
                    <div><p className="text-xs text-muted-foreground">Employee</p><p className="font-medium">{plan.employeeCost > 0 ? `${fmt(plan.employeeCost)}/mo` : "Paid"}</p></div>
                    <div><p className="text-xs text-muted-foreground">Enrolled</p><p className="font-medium">{plan.enrolled}/{plan.eligible}</p></div>
                  </div>
                </div>
                <div className="mt-3">
                  <Progress value={(plan.enrolled / plan.eligible) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="enrollment" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Employee Enrollment Status</CardTitle>
              <CardDescription>Current benefit elections by employee</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground text-left">
                      <th className="py-2 pr-4">Employee</th>
                      <th className="py-2 pr-4">Medical</th>
                      <th className="py-2 pr-4">Dental</th>
                      <th className="py-2 pr-4">Vision</th>
                      <th className="py-2 pr-4">Life</th>
                      <th className="py-2 pr-4">401(k)</th>
                      <th className="py-2 text-right">Total/mo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {["Maria Johnson", "James Williams", "Destiny Brown", "Robert Davis", "Angela Martinez"].map((name, i) => (
                      <tr key={name} className="border-b border-border/40">
                        <td className="py-2 pr-4 font-medium">{name}</td>
                        <td className="py-2 pr-4"><Badge className="bg-emerald-500/20 text-emerald-400 text-xs">PPO</Badge></td>
                        <td className="py-2 pr-4"><Badge className="bg-emerald-500/20 text-emerald-400 text-xs">Yes</Badge></td>
                        <td className="py-2 pr-4">{i % 2 === 0 ? <Badge className="bg-emerald-500/20 text-emerald-400 text-xs">Yes</Badge> : <span className="text-muted-foreground">—</span>}</td>
                        <td className="py-2 pr-4"><Badge className="bg-sky-500/20 text-sky-400 text-xs">Basic</Badge></td>
                        <td className="py-2 pr-4">{i < 3 ? <Badge className="bg-violet-500/20 text-violet-400 text-xs">3%</Badge> : <span className="text-muted-foreground">—</span>}</td>
                        <td className="py-2 text-right font-medium">{fmt(125 + 28 + (i % 2 === 0 ? 12 : 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="carriers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5 text-sky-400" /> Carrier Feed Status</CardTitle>
              <CardDescription>Automated enrollment data exchange with insurance carriers</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {CARRIER_FEEDS.map(feed => (
                <div key={feed.carrier} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-3">
                    {feed.status === "active" ? <CheckCircle className="h-5 w-5 text-emerald-400" /> : <AlertTriangle className="h-5 w-5 text-rose-400" />}
                    <div>
                      <p className="font-medium">{feed.carrier}</p>
                      <p className="text-sm text-foreground">Format: {feed.format} · Last sync: {feed.lastSync}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={feed.status === "active" ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}>
                      {feed.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">Next: {feed.nextSync}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="open-enrollment" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Calendar className="h-5 w-5 text-amber-400" /> Open Enrollment — Nov 2026</CardTitle>
              <CardDescription>Configure open enrollment period and communications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-muted/30 text-center">
                  <p className="text-sm text-foreground">Enrollment Window</p>
                  <p className="font-semibold">Nov 1–30, 2026</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30 text-center">
                  <p className="text-sm text-foreground">Effective Date</p>
                  <p className="font-semibold">Jan 1, 2027</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30 text-center">
                  <p className="text-sm text-foreground">Status</p>
                  <Badge className="bg-amber-500/20 text-amber-400">Upcoming</Badge>
                </div>
              </div>
              <div className="space-y-3 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <div><p className="font-medium">Auto-send enrollment reminders</p><p className="text-xs text-muted-foreground">Email employees at enrollment open, mid-period, and 3 days before close</p></div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="font-medium">Allow dependent changes</p><p className="text-xs text-muted-foreground">Employees can add/remove dependents during open enrollment</p></div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="font-medium">Benefits comparison tool</p><p className="text-xs text-muted-foreground">Show side-by-side plan comparisons to employees</p></div>
                  <Switch defaultChecked />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
