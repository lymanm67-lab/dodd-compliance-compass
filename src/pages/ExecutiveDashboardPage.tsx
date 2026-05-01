import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Clock,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Target,
  Zap,
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";

interface KPI {
  label: string;
  value: string;
  change: number;
  changeLabel: string;
  icon: React.ReactNode;
  target?: string;
  status: "good" | "warning" | "critical";
}

const EXECUTIVE_KPIS: KPI[] = [
  { label: "Monthly Revenue", value: "$127,450", change: 12.3, changeLabel: "vs last month", icon: <DollarSign className="h-5 w-5" />, target: "$150,000", status: "good" },
  { label: "Active Clients", value: "84", change: 5.0, changeLabel: "vs last month", icon: <Users className="h-5 w-5" />, target: "100", status: "good" },
  { label: "Staff Utilization", value: "87%", change: 3.2, changeLabel: "vs last month", icon: <Activity className="h-5 w-5" />, target: "90%", status: "warning" },
  { label: "Compliance Score", value: "96%", change: 1.5, changeLabel: "vs last month", icon: <Shield className="h-5 w-5" />, target: "95%", status: "good" },
  { label: "Claim Denial Rate", value: "4.2%", change: -1.8, changeLabel: "vs last month", icon: <AlertTriangle className="h-5 w-5" />, target: "<5%", status: "good" },
  { label: "Avg Reimbursement", value: "18 days", change: -3.0, changeLabel: "vs last month", icon: <Clock className="h-5 w-5" />, target: "15 days", status: "warning" },
  { label: "EVV Compliance", value: "99.1%", change: 0.3, changeLabel: "vs last month", icon: <CheckCircle2 className="h-5 w-5" />, target: "99%", status: "good" },
  { label: "Staff Retention", value: "82%", change: -2.1, changeLabel: "vs last quarter", icon: <Users className="h-5 w-5" />, target: "85%", status: "warning" },
];

interface Alert {
  id: string;
  type: "critical" | "warning" | "info";
  message: string;
  timestamp: string;
  action?: string;
}

const ALERTS: Alert[] = [
  { id: "a1", type: "critical", message: "3 staff certifications expiring within 7 days", timestamp: "2 hours ago", action: "View Certifications" },
  { id: "a2", type: "warning", message: "EVV compliance dropped below 99% for Community Home B", timestamp: "4 hours ago", action: "View Report" },
  { id: "a3", type: "warning", message: "5 claims pending over 30 days without response", timestamp: "6 hours ago", action: "Review Claims" },
  { id: "a4", type: "info", message: "Payroll sync completed — 47 timesheets processed", timestamp: "8 hours ago" },
  { id: "a5", type: "info", message: "Monthly compliance report ready for download", timestamp: "1 day ago", action: "Download" },
];

interface OperationalMetric {
  category: string;
  metrics: { name: string; value: string; status: "good" | "warning" | "critical"; sparkline: number[] }[];
}

const OPERATIONAL_METRICS: OperationalMetric[] = [
  {
    category: "Revenue & Billing",
    metrics: [
      { name: "Claims Submitted", value: "342", status: "good", sparkline: [65, 70, 68, 75, 80, 82] },
      { name: "Claims Paid", value: "318", status: "good", sparkline: [60, 62, 65, 70, 72, 76] },
      { name: "Revenue per Client", value: "$1,517", status: "good", sparkline: [1400, 1450, 1480, 1500, 1510, 1517] },
      { name: "Outstanding AR", value: "$24,200", status: "warning", sparkline: [18000, 20000, 22000, 21000, 23000, 24200] },
    ]
  },
  {
    category: "Operations",
    metrics: [
      { name: "Scheduled Shifts", value: "480", status: "good", sparkline: [420, 440, 450, 460, 470, 480] },
      { name: "Open Shifts", value: "12", status: "warning", sparkline: [8, 10, 15, 12, 14, 12] },
      { name: "No-Show Rate", value: "2.1%", status: "good", sparkline: [3.5, 3.0, 2.8, 2.5, 2.3, 2.1] },
      { name: "Overtime Hours", value: "64h", status: "warning", sparkline: [40, 45, 52, 58, 60, 64] },
    ]
  },
  {
    category: "Compliance",
    metrics: [
      { name: "Active ISPs", value: "84", status: "good", sparkline: [78, 80, 81, 82, 83, 84] },
      { name: "Overdue Plans", value: "2", status: "warning", sparkline: [5, 4, 3, 3, 2, 2] },
      { name: "Incident Reports (MTD)", value: "6", status: "good", sparkline: [8, 7, 9, 6, 5, 6] },
      { name: "Audit Readiness", value: "94%", status: "good", sparkline: [88, 89, 90, 91, 93, 94] },
    ]
  },
];

const alertColors = {
  critical: "border-l-destructive bg-destructive/5",
  warning: "border-l-amber-500 bg-amber-500/5",
  info: "border-l-primary bg-primary/5",
};

const statusBg = {
  good: "text-green-600",
  warning: "text-amber-600",
  critical: "text-destructive",
};

export default function ExecutiveDashboardPage() {
  const [timePeriod, setTimePeriod] = useState("month");

  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      <DemoDataBadge className="mb-4" />
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-primary" />
            Executive Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Real-time agency performance and compliance overview</p>
        </div>
        <Select value={timePeriod} onValueChange={setTimePeriod}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="quarter">This Quarter</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {EXECUTIVE_KPIS.map(kpi => (
          <Card key={kpi.label} className={kpi.status === "critical" ? "border-destructive/30" : ""}>
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center justify-between mb-2">
                <div className={`p-1.5 rounded-lg ${kpi.status === "good" ? "bg-primary/10 text-primary" : kpi.status === "warning" ? "bg-amber-500/10 text-amber-500" : "bg-destructive/10 text-destructive"}`}>
                  {kpi.icon}
                </div>
                <div className={`flex items-center gap-0.5 text-xs font-medium ${kpi.change > 0 ? "text-green-600" : kpi.change < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                  {kpi.change > 0 ? <TrendingUp className="h-3 w-3" /> : kpi.change < 0 ? <TrendingDown className="h-3 w-3" /> : null}
                  {kpi.change > 0 ? "+" : ""}{kpi.change}%
                </div>
              </div>
              <p className="text-xl font-bold">{kpi.value}</p>
              <p className="text-xs text-muted-foreground">{kpi.label}</p>
              {kpi.target && (
                <p className="text-[10px] text-muted-foreground mt-1">Target: {kpi.target}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alerts */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            Active Alerts
            {ALERTS.filter(a => a.type === "critical").length > 0 && (
              <Badge variant="destructive" className="text-[10px]">
                {ALERTS.filter(a => a.type === "critical").length} Critical
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {ALERTS.map(alert => (
            <div key={alert.id} className={`p-3 rounded-lg border-l-2 ${alertColors[alert.type]}`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium">{alert.message}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{alert.timestamp}</p>
                </div>
                {alert.action && (
                  <Badge variant="outline" className="text-[10px] cursor-pointer shrink-0">
                    {alert.action}
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Operational Metrics */}
      <Tabs defaultValue="Revenue & Billing" className="space-y-4">
        <TabsList>
          {OPERATIONAL_METRICS.map(cat => (
            <TabsTrigger key={cat.category} value={cat.category}>{cat.category}</TabsTrigger>
          ))}
        </TabsList>
        {OPERATIONAL_METRICS.map(cat => (
          <TabsContent key={cat.category} value={cat.category}>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {cat.metrics.map(metric => (
                <Card key={metric.name}>
                  <CardContent className="pt-4 pb-3">
                    <p className="text-xs text-muted-foreground">{metric.name}</p>
                    <p className={`text-2xl font-bold mt-1 ${statusBg[metric.status]}`}>{metric.value}</p>
                    {/* Mini sparkline */}
                    <div className="flex items-end gap-0.5 mt-2 h-6">
                      {metric.sparkline.map((val, i) => {
                        const max = Math.max(...metric.sparkline);
                        const min = Math.min(...metric.sparkline);
                        const range = max - min || 1;
                        const height = ((val - min) / range) * 100;
                        return (
                          <div
                            key={i}
                            className={`flex-1 rounded-sm ${i === metric.sparkline.length - 1 ? "bg-primary" : "bg-primary/30"}`}
                            style={{ height: `${Math.max(15, height)}%` }}
                          />
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Agency Health Score */}
      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="pt-6 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Agency Health Score
              </h3>
              <p className="text-sm text-foreground mt-1">
                Composite score based on compliance, financials, operations, and staff metrics
              </p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-primary">87</p>
              <p className="text-xs text-muted-foreground">/100</p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-4">
            {[
              { name: "Compliance", score: 96, color: "bg-green-500" },
              { name: "Financial", score: 82, color: "bg-amber-500" },
              { name: "Operations", score: 88, color: "bg-primary" },
              { name: "Staffing", score: 79, color: "bg-amber-500" },
            ].map(dim => (
              <div key={dim.name} className="text-center">
                <Progress value={dim.score} className="h-2 mb-1" />
                <p className="text-xs font-medium">{dim.name}</p>
                <p className="text-xs text-muted-foreground">{dim.score}%</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
