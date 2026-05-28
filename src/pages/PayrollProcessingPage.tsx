import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  DollarSign, Play, CheckCircle, AlertTriangle, Clock, Users,
  Calculator, FileText, Download, RefreshCw, CalendarDays, ArrowRight,
  Ban, Eye, Printer, Send
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";

interface PayrollRun {
  id: string;
  period: string;
  periodStart: string;
  periodEnd: string;
  status: "draft" | "calculating" | "review" | "approved" | "processing" | "completed" | "failed";
  employeeCount: number;
  grossTotal: number;
  netTotal: number;
  taxTotal: number;
  deductionsTotal: number;
  createdAt: string;
}

interface EmployeePayStub {
  id: string;
  name: string;
  hoursRegular: number;
  hoursOvertime: number;
  hourlyRate: number;
  grossPay: number;
  federalTax: number;
  stateTax: number;
  socialSecurity: number;
  medicare: number;
  healthInsurance: number;
  retirement401k: number;
  netPay: number;
  status: "pending" | "approved" | "void";
}

const MOCK_RUNS: PayrollRun[] = [
  {
    id: "PR-2026-007", period: "Apr 1–15, 2026", periodStart: "2026-04-01", periodEnd: "2026-04-15",
    status: "completed", employeeCount: 24, grossTotal: 67840, netTotal: 48205.60,
    taxTotal: 13568, deductionsTotal: 6066.40, createdAt: "2026-04-14"
  },
  {
    id: "PR-2026-008", period: "Apr 16–30, 2026", periodStart: "2026-04-16", periodEnd: "2026-04-30",
    status: "review", employeeCount: 24, grossTotal: 69120, netTotal: 49115.20,
    taxTotal: 13824, deductionsTotal: 6180.80, createdAt: "2026-04-28"
  },
];

const MOCK_STUBS: EmployeePayStub[] = [
  { id: "1", name: "Maria Johnson", hoursRegular: 80, hoursOvertime: 4, hourlyRate: 18.50, grossPay: 1591, federalTax: 191, stateTax: 64, socialSecurity: 99, medicare: 23, healthInsurance: 125, retirement401k: 48, netPay: 1041, status: "approved" },
  { id: "2", name: "James Williams", hoursRegular: 80, hoursOvertime: 0, hourlyRate: 17.25, grossPay: 1380, federalTax: 166, stateTax: 55, socialSecurity: 86, medicare: 20, healthInsurance: 125, retirement401k: 41, netPay: 887, status: "approved" },
  { id: "3", name: "Destiny Brown", hoursRegular: 76, hoursOvertime: 8, hourlyRate: 19.00, grossPay: 1672, federalTax: 201, stateTax: 67, socialSecurity: 104, medicare: 24, healthInsurance: 175, retirement401k: 50, netPay: 1051, status: "pending" },
  { id: "4", name: "Robert Davis", hoursRegular: 80, hoursOvertime: 2, hourlyRate: 16.75, grossPay: 1390.25, federalTax: 167, stateTax: 56, socialSecurity: 86, medicare: 20, healthInsurance: 125, retirement401k: 42, netPay: 894.25, status: "pending" },
  { id: "5", name: "Angela Martinez", hoursRegular: 80, hoursOvertime: 6, hourlyRate: 20.00, grossPay: 1780, federalTax: 214, stateTax: 71, socialSecurity: 110, medicare: 26, healthInsurance: 175, retirement401k: 53, netPay: 1131, status: "approved" },
];

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  draft: { label: "Draft", color: "bg-muted text-muted-foreground", icon: FileText },
  calculating: { label: "Calculating", color: "bg-blue-500/20 text-blue-400", icon: Calculator },
  review: { label: "In Review", color: "bg-amber-500/20 text-amber-400", icon: Eye },
  approved: { label: "Approved", color: "bg-emerald-500/20 text-emerald-400", icon: CheckCircle },
  processing: { label: "Processing", color: "bg-violet-500/20 text-violet-400", icon: RefreshCw },
  completed: { label: "Completed", color: "bg-green-500/20 text-green-400", icon: CheckCircle },
  failed: { label: "Failed", color: "bg-red-500/20 text-red-400", icon: AlertTriangle },
};

export default function PayrollProcessingPage() {
  const { liveMode, setLiveMode } = useLiveMode("livedemo:payroll-processing");
  const [activeTab, setActiveTab] = useState("runs");
  const [selectedRun, setSelectedRun] = useState<PayrollRun | null>(null);
  const [frequency, setFrequency] = useState("biweekly");
  const [autoCalcTax, setAutoCalcTax] = useState(true);
  const runs = liveMode ? [] : MOCK_RUNS;
  const stubs = liveMode ? [] : MOCK_STUBS;

  const handleRunPayroll = () => {
    toast.success("Payroll run initiated — calculating gross-to-net for 24 employees...");
    setTimeout(() => toast.info("Tax withholding computed. Review pending."), 2000);
  };

  const handleApprove = () => {
    toast.success("Payroll approved! Processing direct deposits...");
  };

  const fmt = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-7xl">
      {!liveMode && <DemoDataBadge className="mb-4" />}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <DollarSign className="h-7 w-7 text-emerald-400" /> Payroll Processing
          </h1>
          <p className="text-muted-foreground mt-1">Run payroll, calculate taxes, approve & process payments</p>
        </div>
        <div className="flex items-center gap-3">
          <LiveDemoToggle storageKey="livedemo:payroll-processing" value={liveMode} onChange={setLiveMode} />
          <Button onClick={handleRunPayroll} className="gap-2">
            <Play className="h-4 w-4" /> Run New Payroll
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Next Pay Date", value: "Apr 30", icon: CalendarDays, color: "text-sky-400" },
          { label: "Active Employees", value: "24", icon: Users, color: "text-emerald-400" },
          { label: "YTD Payroll", value: "$481,920", icon: DollarSign, color: "text-amber-400" },
          { label: "Tax Liability", value: "$96,384", icon: Calculator, color: "text-rose-400" },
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
          <TabsTrigger value="runs">Payroll Runs</TabsTrigger>
          <TabsTrigger value="calculator">Gross-to-Net</TabsTrigger>
          <TabsTrigger value="taxes">Tax Withholding</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* PAYROLL RUNS */}
        <TabsContent value="runs" className="space-y-4">
          {MOCK_RUNS.map(run => {
            const cfg = statusConfig[run.status];
            const Icon = cfg.icon;
            return (
              <Card key={run.id} className="cursor-pointer hover:border-primary/40 transition-colors" onClick={() => setSelectedRun(run)}>
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{run.id}</span>
                        <Badge className={cfg.color}><Icon className="h-3 w-3 mr-1" />{cfg.label}</Badge>
                      </div>
                      <p className="text-sm text-foreground">{run.period} · {run.employeeCount} employees</p>
                    </div>
                    <div className="grid grid-cols-3 gap-6 text-right">
                      <div><p className="text-xs text-muted-foreground">Gross</p><p className="font-semibold">{fmt(run.grossTotal)}</p></div>
                      <div><p className="text-xs text-muted-foreground">Taxes</p><p className="font-semibold text-rose-400">{fmt(run.taxTotal)}</p></div>
                      <div><p className="text-xs text-muted-foreground">Net</p><p className="font-semibold text-emerald-400">{fmt(run.netTotal)}</p></div>
                    </div>
                  </div>

                  {run.status === "review" && (
                    <div className="mt-4 flex gap-2">
                      <Button size="sm" className="gap-1" onClick={(e) => { e.stopPropagation(); handleApprove(); }}>
                        <CheckCircle className="h-3 w-3" /> Approve & Process
                      </Button>
                      <Button size="sm" variant="outline" className="gap-1" onClick={(e) => e.stopPropagation()}>
                        <Eye className="h-3 w-3" /> Review Details
                      </Button>
                      <Button size="sm" variant="ghost" className="gap-1 text-red-400" onClick={(e) => e.stopPropagation()}>
                        <Ban className="h-3 w-3" /> Void
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {/* Employee Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Employee Pay Detail — Current Period</CardTitle>
              <CardDescription>Individual gross-to-net breakdown per employee</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground text-left">
                      <th className="py-2 pr-4">Employee</th>
                      <th className="py-2 pr-4 text-right">Reg Hrs</th>
                      <th className="py-2 pr-4 text-right">OT Hrs</th>
                      <th className="py-2 pr-4 text-right">Gross</th>
                      <th className="py-2 pr-4 text-right">Fed Tax</th>
                      <th className="py-2 pr-4 text-right">State Tax</th>
                      <th className="py-2 pr-4 text-right">SS/Med</th>
                      <th className="py-2 pr-4 text-right">Deductions</th>
                      <th className="py-2 pr-4 text-right">Net Pay</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_STUBS.map(emp => (
                      <tr key={emp.id} className="border-b border-border/40">
                        <td className="py-2.5 pr-4 font-medium">{emp.name}</td>
                        <td className="py-2.5 pr-4 text-right">{emp.hoursRegular}</td>
                        <td className="py-2.5 pr-4 text-right">{emp.hoursOvertime > 0 ? emp.hoursOvertime : "—"}</td>
                        <td className="py-2.5 pr-4 text-right">{fmt(emp.grossPay)}</td>
                        <td className="py-2.5 pr-4 text-right text-rose-400">{fmt(emp.federalTax)}</td>
                        <td className="py-2.5 pr-4 text-right text-rose-400">{fmt(emp.stateTax)}</td>
                        <td className="py-2.5 pr-4 text-right text-rose-400">{fmt(emp.socialSecurity + emp.medicare)}</td>
                        <td className="py-2.5 pr-4 text-right text-amber-400">{fmt(emp.healthInsurance + emp.retirement401k)}</td>
                        <td className="py-2.5 pr-4 text-right font-semibold text-emerald-400">{fmt(emp.netPay)}</td>
                        <td className="py-2.5">
                          <Badge variant={emp.status === "approved" ? "default" : "secondary"} className="text-xs">
                            {emp.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" className="gap-1"><Download className="h-3 w-3" /> Export CSV</Button>
                <Button variant="outline" size="sm" className="gap-1"><Printer className="h-3 w-3" /> Print Pay Stubs</Button>
                <Button variant="outline" size="sm" className="gap-1"><Send className="h-3 w-3" /> Email Pay Stubs</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* GROSS-TO-NET CALCULATOR */}
        <TabsContent value="calculator" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Calculator className="h-5 w-5 text-emerald-400" /> Gross-to-Net Calculator</CardTitle>
              <CardDescription>Estimate take-home pay for any employee scenario</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Hourly Rate ($)</Label>
                  <Input type="number" defaultValue="18.50" />
                </div>
                <div className="space-y-2">
                  <Label>Regular Hours</Label>
                  <Input type="number" defaultValue="80" />
                </div>
                <div className="space-y-2">
                  <Label>Overtime Hours</Label>
                  <Input type="number" defaultValue="0" />
                </div>
                <div className="space-y-2">
                  <Label>Filing Status</Label>
                  <Select defaultValue="single">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single</SelectItem>
                      <SelectItem value="married">Married Filing Jointly</SelectItem>
                      <SelectItem value="head">Head of Household</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Federal Allowances</Label>
                  <Input type="number" defaultValue="1" />
                </div>
                <div className="space-y-2">
                  <Label>State (Ohio)</Label>
                  <Select defaultValue="ohio">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ohio">Ohio</SelectItem>
                      <SelectItem value="indiana">Indiana</SelectItem>
                      <SelectItem value="kentucky">Kentucky</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button className="gap-2"><Calculator className="h-4 w-4" /> Calculate</Button>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Gross Pay</p>
                  <p className="text-lg font-bold">$1,480.00</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-rose-500/10">
                  <p className="text-xs text-muted-foreground">Total Taxes</p>
                  <p className="text-lg font-bold text-rose-400">-$338.12</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-amber-500/10">
                  <p className="text-xs text-muted-foreground">Deductions</p>
                  <p className="text-lg font-bold text-amber-400">-$173.00</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-emerald-500/10">
                  <p className="text-xs text-muted-foreground">Net Pay</p>
                  <p className="text-lg font-bold text-emerald-400">$968.88</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAX WITHHOLDING */}
        <TabsContent value="taxes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tax Withholding Summary</CardTitle>
              <CardDescription>Federal, state, and local tax obligations for current quarter</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Federal Income Tax (Employer)", amount: "$28,416", due: "Apr 30, 2026", pct: 75 },
                { label: "Ohio State Income Tax", amount: "$11,366", due: "Apr 30, 2026", pct: 75 },
                { label: "Social Security (6.2%)", amount: "$29,879", due: "Apr 30, 2026", pct: 62 },
                { label: "Medicare (1.45%)", amount: "$6,988", due: "Apr 30, 2026", pct: 62 },
                { label: "Ohio BWC Workers' Comp", amount: "$4,819", due: "Jun 30, 2026", pct: 40 },
                { label: "SUTA (Ohio)", amount: "$3,372", due: "Apr 30, 2026", pct: 75 },
                { label: "FUTA", amount: "$1,440", due: "Apr 30, 2026", pct: 75 },
              ].map(tax => (
                <div key={tax.label} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{tax.label}</span>
                    <span className="font-medium">{tax.amount} · Due {tax.due}</span>
                  </div>
                  <Progress value={tax.pct} className="h-2" />
                </div>
              ))}
              <div className="pt-4 border-t flex justify-between items-center">
                <div>
                  <p className="text-sm text-foreground">Q2 Total Tax Liability</p>
                  <p className="text-xl font-bold text-rose-400">$86,280</p>
                </div>
                <Button variant="outline" className="gap-1"><FileText className="h-4 w-4" /> Generate 941 Report</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SETTINGS */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Payroll Configuration</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Pay Frequency</Label>
                <Select value={frequency} onValueChange={setFrequency}>
                  <SelectTrigger className="w-60"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Bi-Weekly</SelectItem>
                    <SelectItem value="semimonthly">Semi-Monthly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <div><Label>Auto-Calculate Tax Withholding</Label><p className="text-xs text-muted-foreground">Automatically compute federal/state taxes per employee W-4</p></div>
                <Switch checked={autoCalcTax} onCheckedChange={setAutoCalcTax} />
              </div>
              <div className="flex items-center justify-between">
                <div><Label>Direct Deposit</Label><p className="text-xs text-muted-foreground">Enable ACH direct deposit processing</p></div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div><Label>Auto-Import EVV Hours</Label><p className="text-xs text-muted-foreground">Pull approved EVV clock-in/out data into payroll</p></div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
