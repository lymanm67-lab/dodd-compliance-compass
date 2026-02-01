import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  Download, 
  Clock, 
  AlertTriangle, 
  Users,
  Calendar,
  FileSpreadsheet,
  TrendingUp,
  CheckCircle2,
  Settings
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface PayrollEntry {
  caregiver_id: string;
  caregiver_name: string;
  regular_hours: number;
  overtime_hours: number;
  total_hours: number;
  regular_pay: number;
  overtime_pay: number;
  total_pay: number;
  visits_count: number;
}

interface OvertimeAlert {
  caregiver_id: string;
  caregiver_name: string;
  current_hours: number;
  projected_hours: number;
  overtime_threshold: number;
  status: "warning" | "critical";
}

export function PayrollIntegration() {
  const { user } = useAuth();
  const [payrollData, setPayrollData] = useState<PayrollEntry[]>([]);
  const [overtimeAlerts, setOvertimeAlerts] = useState<OvertimeAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: getPayPeriodStart(),
    end: getPayPeriodEnd()
  });
  const [exportFormat, setExportFormat] = useState<"csv" | "adp" | "paychex" | "gusto">("csv");
  const [overtimeThreshold, setOvertimeThreshold] = useState(40);

  function getPayPeriodStart() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const start = new Date(now.setDate(diff));
    start.setDate(start.getDate() - 7); // Previous week start
    return start.toISOString().split("T")[0];
  }

  function getPayPeriodEnd() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const end = new Date(now.setDate(diff - 1));
    return end.toISOString().split("T")[0];
  }

  useEffect(() => {
    if (user) {
      fetchPayrollData();
    }
  }, [user, dateRange]);

  const fetchPayrollData = async () => {
    setLoading(true);
    
    try {
      // Fetch visits within date range
      const { data: visits } = await supabase
        .from("evv_visits")
        .select(`
          *,
          caregiver:evv_caregivers(id, first_name, last_name, hourly_rate)
        `)
        .eq("user_id", user?.id)
        .eq("status", "completed")
        .gte("actual_clock_in", dateRange.start)
        .lte("actual_clock_in", dateRange.end);

      if (!visits) {
        setPayrollData([]);
        return;
      }

      // Calculate payroll by caregiver
      const payrollMap: Record<string, PayrollEntry> = {};

      visits.forEach(visit => {
        if (!visit.caregiver || !visit.actual_clock_in || !visit.actual_clock_out) return;

        const caregiverId = visit.caregiver.id;
        const name = `${visit.caregiver.first_name} ${visit.caregiver.last_name}`;
        const hourlyRate = visit.caregiver.hourly_rate || 15;

        const clockIn = new Date(visit.actual_clock_in);
        const clockOut = new Date(visit.actual_clock_out);
        const hours = (clockOut.getTime() - clockIn.getTime()) / (1000 * 60 * 60);

        if (!payrollMap[caregiverId]) {
          payrollMap[caregiverId] = {
            caregiver_id: caregiverId,
            caregiver_name: name,
            regular_hours: 0,
            overtime_hours: 0,
            total_hours: 0,
            regular_pay: 0,
            overtime_pay: 0,
            total_pay: 0,
            visits_count: 0
          };
        }

        payrollMap[caregiverId].total_hours += hours;
        payrollMap[caregiverId].visits_count += 1;
      });

      // Calculate overtime
      Object.values(payrollMap).forEach(entry => {
        const hourlyRate = 15; // Default rate

        if (entry.total_hours > overtimeThreshold) {
          entry.regular_hours = overtimeThreshold;
          entry.overtime_hours = entry.total_hours - overtimeThreshold;
        } else {
          entry.regular_hours = entry.total_hours;
          entry.overtime_hours = 0;
        }

        entry.regular_pay = entry.regular_hours * hourlyRate;
        entry.overtime_pay = entry.overtime_hours * hourlyRate * 1.5;
        entry.total_pay = entry.regular_pay + entry.overtime_pay;
      });

      setPayrollData(Object.values(payrollMap));
      calculateOvertimeAlerts(Object.values(payrollMap));
    } catch (error) {
      toast.error("Failed to fetch payroll data");
    } finally {
      setLoading(false);
    }
  };

  const calculateOvertimeAlerts = (data: PayrollEntry[]) => {
    const alerts: OvertimeAlert[] = [];
    
    data.forEach(entry => {
      if (entry.total_hours >= overtimeThreshold * 0.8) {
        alerts.push({
          caregiver_id: entry.caregiver_id,
          caregiver_name: entry.caregiver_name,
          current_hours: entry.total_hours,
          projected_hours: entry.total_hours * 1.2, // Simple projection
          overtime_threshold: overtimeThreshold,
          status: entry.total_hours >= overtimeThreshold ? "critical" : "warning"
        });
      }
    });

    setOvertimeAlerts(alerts);
  };

  const exportPayroll = () => {
    if (payrollData.length === 0) {
      toast.error("No payroll data to export");
      return;
    }

    let content = "";
    let filename = "";
    let mimeType = "text/csv";

    switch (exportFormat) {
      case "csv":
        content = generateCSV();
        filename = `payroll_${dateRange.start}_${dateRange.end}.csv`;
        break;
      case "adp":
        content = generateADPFormat();
        filename = `payroll_adp_${dateRange.start}.csv`;
        break;
      case "paychex":
        content = generatePaychexFormat();
        filename = `payroll_paychex_${dateRange.start}.csv`;
        break;
      case "gusto":
        content = generateGustoFormat();
        filename = `payroll_gusto_${dateRange.start}.csv`;
        break;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    toast.success(`Exported payroll in ${exportFormat.toUpperCase()} format`);
  };

  const generateCSV = () => {
    const headers = ["Employee Name", "Regular Hours", "OT Hours", "Total Hours", "Regular Pay", "OT Pay", "Total Pay", "Visits"];
    const rows = payrollData.map(p => [
      p.caregiver_name,
      p.regular_hours.toFixed(2),
      p.overtime_hours.toFixed(2),
      p.total_hours.toFixed(2),
      p.regular_pay.toFixed(2),
      p.overtime_pay.toFixed(2),
      p.total_pay.toFixed(2),
      p.visits_count
    ]);
    return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  };

  const generateADPFormat = () => {
    // ADP specific format
    const headers = ["Co Code", "Batch ID", "File #", "Reg Hours", "O/T Hours", "Rate Code", "Temp Dept"];
    const rows = payrollData.map((p, idx) => [
      "001",
      "TIMEIMPORT",
      `EMP${String(idx + 1).padStart(5, "0")}`,
      p.regular_hours.toFixed(2),
      p.overtime_hours.toFixed(2),
      "REG",
      "100"
    ]);
    return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  };

  const generatePaychexFormat = () => {
    // Paychex specific format
    const headers = ["Employee ID", "Regular Hours", "Overtime Hours", "Check Date", "Pay Frequency"];
    const rows = payrollData.map((p, idx) => [
      `PCX${String(idx + 1).padStart(6, "0")}`,
      p.regular_hours.toFixed(2),
      p.overtime_hours.toFixed(2),
      dateRange.end,
      "W"
    ]);
    return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  };

  const generateGustoFormat = () => {
    // Gusto specific format
    const headers = ["employee_email", "hours", "overtime_hours", "pay_period_start", "pay_period_end"];
    const rows = payrollData.map(p => [
      `${p.caregiver_name.toLowerCase().replace(" ", ".")}@agency.com`,
      p.regular_hours.toFixed(2),
      p.overtime_hours.toFixed(2),
      dateRange.start,
      dateRange.end
    ]);
    return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  };

  const totalRegularPay = payrollData.reduce((sum, p) => sum + p.regular_pay, 0);
  const totalOvertimePay = payrollData.reduce((sum, p) => sum + p.overtime_pay, 0);
  const totalPay = payrollData.reduce((sum, p) => sum + p.total_pay, 0);

  return (
    <div className="space-y-6">
      {/* Overtime Alerts */}
      {overtimeAlerts.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Overtime Alerts</AlertTitle>
          <AlertDescription>
            {overtimeAlerts.filter(a => a.status === "critical").length} employees have exceeded overtime threshold.
            {overtimeAlerts.filter(a => a.status === "warning").length} employees are approaching overtime.
          </AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">{payrollData.length}</p>
                <p className="text-xs text-muted-foreground">Employees</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">
                  {payrollData.reduce((sum, p) => sum + p.total_hours, 0).toFixed(1)}h
                </p>
                <p className="text-xs text-muted-foreground">Total Hours</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-2xl font-bold">
                  {payrollData.reduce((sum, p) => sum + p.overtime_hours, 0).toFixed(1)}h
                </p>
                <p className="text-xs text-muted-foreground">Overtime Hours</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">${totalPay.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Payroll</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="payroll">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="payroll">Payroll Summary</TabsTrigger>
          <TabsTrigger value="overtime">Overtime Monitor</TabsTrigger>
          <TabsTrigger value="export">Export & Integration</TabsTrigger>
        </TabsList>

        <TabsContent value="payroll">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileSpreadsheet className="h-5 w-5" />
                    Pay Period Summary
                  </CardTitle>
                  <CardDescription>
                    {dateRange.start} to {dateRange.end}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    className="w-40"
                  />
                  <Input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    className="w-40"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Loading payroll data...</div>
              ) : payrollData.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No completed visits found for this pay period.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead className="text-right">Regular Hrs</TableHead>
                      <TableHead className="text-right">OT Hrs</TableHead>
                      <TableHead className="text-right">Total Hrs</TableHead>
                      <TableHead className="text-right">Regular Pay</TableHead>
                      <TableHead className="text-right">OT Pay</TableHead>
                      <TableHead className="text-right">Total Pay</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payrollData.map((entry) => (
                      <TableRow key={entry.caregiver_id}>
                        <TableCell className="font-medium">{entry.caregiver_name}</TableCell>
                        <TableCell className="text-right">{entry.regular_hours.toFixed(2)}</TableCell>
                        <TableCell className="text-right">
                          {entry.overtime_hours > 0 ? (
                            <Badge variant="destructive">{entry.overtime_hours.toFixed(2)}</Badge>
                          ) : (
                            "0.00"
                          )}
                        </TableCell>
                        <TableCell className="text-right">{entry.total_hours.toFixed(2)}</TableCell>
                        <TableCell className="text-right">${entry.regular_pay.toFixed(2)}</TableCell>
                        <TableCell className="text-right">${entry.overtime_pay.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-medium">${entry.total_pay.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-muted/50 font-bold">
                      <TableCell>TOTALS</TableCell>
                      <TableCell className="text-right">
                        {payrollData.reduce((s, p) => s + p.regular_hours, 0).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {payrollData.reduce((s, p) => s + p.overtime_hours, 0).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {payrollData.reduce((s, p) => s + p.total_hours, 0).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">${totalRegularPay.toFixed(2)}</TableCell>
                      <TableCell className="text-right">${totalOvertimePay.toFixed(2)}</TableCell>
                      <TableCell className="text-right">${totalPay.toFixed(2)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overtime">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Overtime Monitoring
              </CardTitle>
              <CardDescription>
                Track employees approaching or exceeding overtime thresholds
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Label>Overtime Threshold (hours/week)</Label>
                <Input
                  type="number"
                  value={overtimeThreshold}
                  onChange={(e) => setOvertimeThreshold(parseInt(e.target.value) || 40)}
                  className="w-24"
                />
              </div>

              {overtimeAlerts.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-primary" />
                  <p className="text-muted-foreground">No overtime alerts for this period</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {overtimeAlerts.map((alert) => (
                    <div 
                      key={alert.caregiver_id}
                      className={`p-4 rounded-lg border ${
                        alert.status === "critical" 
                          ? "bg-destructive/10 border-destructive/30" 
                          : "bg-amber-500/10 border-amber-500/30"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{alert.caregiver_name}</p>
                          <p className="text-sm text-muted-foreground">
                            Current: {alert.current_hours.toFixed(1)}h / {alert.overtime_threshold}h threshold
                          </p>
                        </div>
                        <Badge variant={alert.status === "critical" ? "destructive" : "secondary"}>
                          {alert.status === "critical" ? "Over Limit" : "Warning"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="export">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Export to Payroll System
              </CardTitle>
              <CardDescription>
                Export time data in formats compatible with popular payroll providers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Export Format</Label>
                  <Select value={exportFormat} onValueChange={(v: any) => setExportFormat(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="csv">Standard CSV</SelectItem>
                      <SelectItem value="adp">ADP Workforce Now</SelectItem>
                      <SelectItem value="paychex">Paychex Flex</SelectItem>
                      <SelectItem value="gusto">Gusto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button onClick={exportPayroll} className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Export Payroll Data
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mt-6">
                {[
                  { name: "ADP", desc: "Workforce Now compatible format" },
                  { name: "Paychex", desc: "Paychex Flex import format" },
                  { name: "Gusto", desc: "Gusto hours import format" },
                  { name: "QuickBooks", desc: "Coming soon" }
                ].map((provider) => (
                  <div key={provider.name} className="p-4 rounded-lg border">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{provider.name}</p>
                        <p className="text-xs text-muted-foreground">{provider.desc}</p>
                      </div>
                      {provider.name !== "QuickBooks" ? (
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                      ) : (
                        <Badge variant="outline">Soon</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
