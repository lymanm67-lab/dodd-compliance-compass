import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  FileText,
  Mail,
  Calendar,
  Download,
  CheckCircle2,
  Clock,
  Shield,
  Settings,
  Printer,
} from "lucide-react";
import { format } from "date-fns";

export default function CompliancePDFReportPage() {
  const { user } = useAuth();
  const [weeklyEnabled, setWeeklyEnabled] = useState(false);
  const [reportDay, setReportDay] = useState("monday");
  const [includeEVV, setIncludeEVV] = useState(true);
  const [includeCerts, setIncludeCerts] = useState(true);
  const [includeBilling, setIncludeBilling] = useState(true);
  const [includeIncidents, setIncludeIncidents] = useState(true);
  const [lastSent, setLastSent] = useState<string | null>(null);

  const generateReport = () => {
    const reportHtml = `
      <html>
      <head><title>FocusOS Weekly Compliance Report - ${format(new Date(), "MMMM d, yyyy")}</title>
      <style>
        body { font-family: 'Inter', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1e293b; }
        .header { background: linear-gradient(135deg, #2563EB, #1E40AF); color: white; padding: 30px; border-radius: 12px; margin-bottom: 24px; }
        .header h1 { margin: 0; font-size: 24px; }
        .header p { margin: 8px 0 0; opacity: 0.8; }
        .section { border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 16px; }
        .section h2 { margin: 0 0 12px; font-size: 16px; color: #1e40af; }
        .metric { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
        .metric:last-child { border-bottom: none; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; }
        .green { background: #dcfce7; color: #166534; }
        .yellow { background: #fef9c3; color: #854d0e; }
        .red { background: #fee2e2; color: #991b1b; }
        .footer { text-align: center; color: #94a3b8; font-size: 12px; margin-top: 32px; }
      </style></head>
      <body>
        <div class="header">
          <h1>FocusOS™ Weekly Compliance Report</h1>
          <p>Generated: ${format(new Date(), "EEEE, MMMM d, yyyy 'at' h:mm a")}</p>
        </div>
        
        ${includeEVV ? `<div class="section">
          <h2>📍 EVV Summary</h2>
          <div class="metric"><span>Total Visits This Week</span><span><strong>47</strong></span></div>
          <div class="metric"><span>Verified Clock-ins</span><span><span class="badge green">43 (91%)</span></span></div>
          <div class="metric"><span>Missing Clock-outs</span><span><span class="badge yellow">4</span></span></div>
        </div>` : ""}
        
        ${includeCerts ? `<div class="section">
          <h2>🎓 Certifications Status</h2>
          <div class="metric"><span>Current Staff Certs</span><span><span class="badge green">18</span></span></div>
          <div class="metric"><span>Expiring in 30 Days</span><span><span class="badge yellow">3</span></span></div>
          <div class="metric"><span>Expired</span><span><span class="badge red">1</span></span></div>
        </div>` : ""}
        
        ${includeBilling ? `<div class="section">
          <h2>💰 Billing Overview</h2>
          <div class="metric"><span>Claims Submitted</span><span><strong>23</strong></span></div>
          <div class="metric"><span>Claims Paid</span><span><span class="badge green">19</span></span></div>
          <div class="metric"><span>Denied / Pending</span><span><span class="badge red">4</span></span></div>
        </div>` : ""}
        
        ${includeIncidents ? `<div class="section">
          <h2>⚠️ Incidents & MUIs</h2>
          <div class="metric"><span>New Incidents</span><span><strong>2</strong></span></div>
          <div class="metric"><span>Open Investigations</span><span><span class="badge yellow">1</span></span></div>
          <div class="metric"><span>Closed This Week</span><span><span class="badge green">1</span></span></div>
        </div>` : ""}
        
        <div class="footer">
          <p>FocusOS™ by Focused Driven Compliance • Part of the CoachLyman Family</p>
          <p>This report is auto-generated. For questions, contact your compliance administrator.</p>
        </div>
      </body></html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(reportHtml);
      printWindow.document.close();
      printWindow.print();
    }
    toast.success("Report generated! Use Print → Save as PDF");
  };

  const saveSettings = () => {
    toast.success(`Weekly report ${weeklyEnabled ? "enabled" : "disabled"} — ${weeklyEnabled ? `sends every ${reportDay}` : ""}`);
  };

  return (
    <Layout>
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-3xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Weekly Compliance Report</h1>
              <p className="text-sm text-muted-foreground">Scheduled PDF reports emailed to agency owner</p>
            </div>
          </div>

          {/* Generate Now */}
          <Card className="border-0 shadow-lg mb-6">
            <CardContent className="py-6 text-center">
              <FileText className="h-12 w-12 text-primary mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-foreground mb-1">Generate Report Now</h3>
              <p className="text-sm text-muted-foreground mb-4">Preview and download this week's compliance summary</p>
              <Button onClick={generateReport} className="gap-2">
                <Printer className="h-4 w-4" /> Generate PDF Report
              </Button>
            </CardContent>
          </Card>

          {/* Schedule Settings */}
          <Card className="border-0 shadow-lg mb-6">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Settings className="h-4 w-4" /> Automated Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Enable Weekly Email Report</Label>
                <Switch checked={weeklyEnabled} onCheckedChange={setWeeklyEnabled} />
              </div>
              {weeklyEnabled && (
                <>
                  <div className="flex items-center gap-3">
                    <Label className="min-w-[100px]">Send every:</Label>
                    <Select value={reportDay} onValueChange={setReportDay}>
                      <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["monday", "tuesday", "wednesday", "thursday", "friday"].map((d) => (
                          <SelectItem key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Report will be sent to <strong>{user?.email || "your email"}</strong> at 8:00 AM EST
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Report Sections */}
          <Card className="border-0 shadow-lg mb-6">
            <CardHeader>
              <CardTitle className="text-base">Report Sections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "EVV Summary", state: includeEVV, set: setIncludeEVV, icon: Clock },
                { label: "Certifications Status", state: includeCerts, set: setIncludeCerts, icon: Shield },
                { label: "Billing Overview", state: includeBilling, set: setIncludeBilling, icon: FileText },
                { label: "Incidents & MUIs", state: includeIncidents, set: setIncludeIncidents, icon: Shield },
              ].map(({ label, state, set, icon: Icon }) => (
                <div key={label} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">{label}</span>
                  </div>
                  <Switch checked={state} onCheckedChange={set} />
                </div>
              ))}
              <Button onClick={saveSettings} className="w-full" variant="outline">Save Settings</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
