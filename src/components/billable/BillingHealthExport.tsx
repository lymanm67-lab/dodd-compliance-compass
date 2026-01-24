import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Download, 
  FileText,
  BarChart3,
  TrendingUp,
  Calendar,
  Building2,
  Printer,
  CheckCircle,
  AlertTriangle,
  XCircle,
  DollarSign
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { format } from "date-fns";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
}

interface EVVDiscrepancy {
  id: string;
  type: "time" | "location" | "missing" | "mismatch";
  staffName: string;
  clientName: string;
  serviceDate: string;
  description: string;
  resolved: boolean;
  addedAt: string;
}

interface ExportOptions {
  includeClaimDetails: boolean;
  includeEVVIssues: boolean;
  includeDenialAnalysis: boolean;
  includeRecommendations: boolean;
}

export function BillingHealthExport() {
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [evvDiscrepancies] = useLocalStorage<EVVDiscrepancy[]>("evv-discrepancies", []);
  const [agencyName, setAgencyName] = useState("");
  const [reportPeriod, setReportPeriod] = useState(() => format(new Date(), "yyyy-MM"));
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    includeClaimDetails: true,
    includeEVVIssues: true,
    includeDenialAnalysis: true,
    includeRecommendations: true,
  });
  const [isExporting, setIsExporting] = useState(false);

  const metrics = useMemo(() => {
    const totalClaims = claims.length;
    const paidClaims = claims.filter(c => c.status === "paid");
    const deniedClaims = claims.filter(c => c.status === "denied");
    const pendingClaims = claims.filter(c => c.status === "pending");
    const suspendedClaims = claims.filter(c => c.status === "suspended");

    const totalBilled = claims.reduce((sum, c) => sum + c.amount, 0);
    const totalPaid = paidClaims.reduce((sum, c) => sum + c.amount, 0);
    const totalDenied = deniedClaims.reduce((sum, c) => sum + c.amount, 0);
    const totalPending = pendingClaims.reduce((sum, c) => sum + c.amount, 0);

    const evvMatchRate = claims.length > 0 
      ? Math.round((claims.filter(c => c.evvMatched).length / claims.length) * 100) 
      : 100;
    
    const denialRate = totalClaims > 0 
      ? Math.round((deniedClaims.length / totalClaims) * 100) 
      : 0;
    
    const collectionRate = totalBilled > 0 
      ? Math.round((totalPaid / totalBilled) * 100) 
      : 0;

    const unresolvedEvv = evvDiscrepancies.filter(d => !d.resolved).length;

    // Health Score
    let healthScore = 100;
    if (denialRate > 5) healthScore -= (denialRate - 5) * 2;
    if (evvMatchRate < 95) healthScore -= (95 - evvMatchRate);
    healthScore -= unresolvedEvv * 3;
    healthScore -= suspendedClaims.length * 5;
    healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

    // Denial reasons breakdown
    const denialReasons = deniedClaims.reduce((acc, c) => {
      const reason = c.denialReason || "Unknown";
      acc[reason] = (acc[reason] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalClaims,
      paidCount: paidClaims.length,
      deniedCount: deniedClaims.length,
      pendingCount: pendingClaims.length,
      suspendedCount: suspendedClaims.length,
      totalBilled,
      totalPaid,
      totalDenied,
      totalPending,
      evvMatchRate,
      denialRate,
      collectionRate,
      unresolvedEvv,
      healthScore,
      denialReasons,
    };
  }, [claims, evvDiscrepancies]);

  const getHealthStatus = (score: number) => {
    if (score >= 90) return { label: "Excellent", color: "#22c55e" };
    if (score >= 75) return { label: "Good", color: "#3b82f6" };
    if (score >= 50) return { label: "Needs Attention", color: "#f59e0b" };
    return { label: "Critical", color: "#ef4444" };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const generateRecommendations = () => {
    const recommendations: string[] = [];
    
    if (metrics.denialRate > 10) {
      recommendations.push("High denial rate detected. Review top denial reasons and implement pre-submission checks.");
    }
    if (metrics.evvMatchRate < 95) {
      recommendations.push("EVV match rate below target. Train staff on proper check-in/check-out procedures.");
    }
    if (metrics.unresolvedEvv > 5) {
      recommendations.push("Multiple unresolved EVV discrepancies. Prioritize resolution before claim submission.");
    }
    if (metrics.pendingCount > 20) {
      recommendations.push("Large backlog of pending claims. Increase claim follow-up frequency.");
    }
    if (metrics.collectionRate < 80) {
      recommendations.push("Collection rate below target. Focus on denial appeals and resubmissions.");
    }
    if (Object.keys(metrics.denialReasons).includes("Prior Authorization")) {
      recommendations.push("Prior authorization denials detected. Verify authorizations before service delivery.");
    }
    
    if (recommendations.length === 0) {
      recommendations.push("Billing health is excellent! Continue current practices.");
    }
    
    return recommendations;
  };

  const exportToPDF = async () => {
    setIsExporting(true);
    
    // Simulate PDF generation
    await new Promise(resolve => setTimeout(resolve, 1000));

    const healthStatus = getHealthStatus(metrics.healthScore);
    const recommendations = generateRecommendations();

    const content = `
<!DOCTYPE html>
<html>
<head>
  <title>Billing Health Report</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
    .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
    .logo { font-size: 24px; font-weight: bold; color: #2563eb; }
    .subtitle { color: #666; margin-top: 5px; }
    .agency { font-size: 18px; margin-top: 15px; }
    .period { color: #888; font-size: 14px; }
    .score-section { text-align: center; padding: 30px; background: #f8fafc; border-radius: 12px; margin: 20px 0; }
    .score { font-size: 72px; font-weight: bold; color: ${healthStatus.color}; }
    .score-label { font-size: 18px; color: ${healthStatus.color}; font-weight: 600; }
    .metrics-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin: 20px 0; }
    .metric-card { padding: 15px; border: 1px solid #e2e8f0; border-radius: 8px; }
    .metric-label { font-size: 12px; color: #64748b; text-transform: uppercase; }
    .metric-value { font-size: 24px; font-weight: bold; margin-top: 5px; }
    .metric-sub { font-size: 12px; color: #94a3b8; }
    .section { margin: 30px 0; }
    .section-title { font-size: 16px; font-weight: 600; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 15px; }
    .list-item { padding: 10px 0; border-bottom: 1px solid #f1f5f9; }
    .recommendation { padding: 10px 15px; background: #fef3c7; border-left: 4px solid #f59e0b; margin: 10px 0; border-radius: 0 8px 8px 0; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #94a3b8; font-size: 12px; }
    .positive { color: #22c55e; }
    .negative { color: #ef4444; }
    .warning { color: #f59e0b; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">📊 Billing Health Report</div>
    <div class="subtitle">DODD Compliance Compass</div>
    ${agencyName ? `<div class="agency">${agencyName}</div>` : ''}
    <div class="period">Report Period: ${reportPeriod}</div>
  </div>

  <div class="score-section">
    <div class="score">${metrics.healthScore}</div>
    <div class="score-label">${healthStatus.label}</div>
  </div>

  <div class="metrics-grid">
    <div class="metric-card">
      <div class="metric-label">Total Billed</div>
      <div class="metric-value">${formatCurrency(metrics.totalBilled)}</div>
      <div class="metric-sub">${metrics.totalClaims} claims</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Collection Rate</div>
      <div class="metric-value ${metrics.collectionRate >= 80 ? 'positive' : 'warning'}">${metrics.collectionRate}%</div>
      <div class="metric-sub">${formatCurrency(metrics.totalPaid)} collected</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Denial Rate</div>
      <div class="metric-value ${metrics.denialRate <= 5 ? 'positive' : 'negative'}">${metrics.denialRate}%</div>
      <div class="metric-sub">${metrics.deniedCount} denied (${formatCurrency(metrics.totalDenied)})</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">EVV Match Rate</div>
      <div class="metric-value ${metrics.evvMatchRate >= 95 ? 'positive' : 'warning'}">${metrics.evvMatchRate}%</div>
      <div class="metric-sub">${metrics.unresolvedEvv} unresolved issues</div>
    </div>
  </div>

  ${exportOptions.includeClaimDetails ? `
  <div class="section">
    <div class="section-title">Claims Summary</div>
    <div class="list-item"><strong>Paid:</strong> ${metrics.paidCount} claims (${formatCurrency(metrics.totalPaid)})</div>
    <div class="list-item"><strong>Pending:</strong> ${metrics.pendingCount} claims (${formatCurrency(metrics.totalPending)})</div>
    <div class="list-item"><strong>Denied:</strong> ${metrics.deniedCount} claims (${formatCurrency(metrics.totalDenied)})</div>
    <div class="list-item"><strong>Suspended:</strong> ${metrics.suspendedCount} claims</div>
  </div>
  ` : ''}

  ${exportOptions.includeDenialAnalysis && Object.keys(metrics.denialReasons).length > 0 ? `
  <div class="section">
    <div class="section-title">Denial Analysis</div>
    ${Object.entries(metrics.denialReasons)
      .sort(([,a], [,b]) => b - a)
      .map(([reason, count]) => `<div class="list-item"><strong>${reason}:</strong> ${count} claims</div>`)
      .join('')}
  </div>
  ` : ''}

  ${exportOptions.includeEVVIssues && evvDiscrepancies.length > 0 ? `
  <div class="section">
    <div class="section-title">EVV Discrepancies</div>
    <div class="list-item"><strong>Total Logged:</strong> ${evvDiscrepancies.length}</div>
    <div class="list-item"><strong>Resolved:</strong> ${evvDiscrepancies.filter(d => d.resolved).length}</div>
    <div class="list-item"><strong>Pending:</strong> ${evvDiscrepancies.filter(d => !d.resolved).length}</div>
  </div>
  ` : ''}

  ${exportOptions.includeRecommendations ? `
  <div class="section">
    <div class="section-title">Recommendations</div>
    ${recommendations.map(rec => `<div class="recommendation">${rec}</div>`).join('')}
  </div>
  ` : ''}

  <div class="footer">
    Generated by DODD Compliance Compass • ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}
  </div>
</body>
</html>
    `;

    const blob = new Blob([content], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const printWindow = window.open(url, "_blank");
    
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
      };
    }

    setIsExporting(false);
    toast.success("Billing health report generated");
  };

  const healthStatus = getHealthStatus(metrics.healthScore);

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Billing Health Report Export
        </CardTitle>
        <CardDescription>
          Generate comprehensive billing health reports for management review
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Health Preview */}
        <div className="p-4 rounded-lg border bg-muted/30 flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Current Health Score</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-3xl font-bold" style={{ color: healthStatus.color }}>
                {metrics.healthScore}
              </span>
              <Badge variant="outline" style={{ color: healthStatus.color, borderColor: healthStatus.color }}>
                {healthStatus.label}
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">{metrics.totalClaims} claims tracked</p>
            <p className="text-lg font-semibold text-primary">{formatCurrency(metrics.totalBilled)}</p>
          </div>
        </div>

        {/* Report Options */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label className="text-xs flex items-center gap-1">
              <Building2 className="w-3 h-3" />
              Agency Name
            </Label>
            <Input
              placeholder="Your Agency Name"
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Report Period
            </Label>
            <Input
              type="month"
              value={reportPeriod}
              onChange={(e) => setReportPeriod(e.target.value)}
            />
          </div>
        </div>

        {/* Include Options */}
        <div className="space-y-3">
          <Label className="text-xs text-muted-foreground">Include in Report</Label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: "includeClaimDetails", label: "Claim Details", icon: FileText },
              { key: "includeEVVIssues", label: "EVV Issues", icon: AlertTriangle },
              { key: "includeDenialAnalysis", label: "Denial Analysis", icon: XCircle },
              { key: "includeRecommendations", label: "Recommendations", icon: TrendingUp },
            ].map(({ key, label, icon: Icon }) => (
              <div key={key} className="flex items-center gap-2 p-2 rounded-lg border">
                <Checkbox
                  checked={exportOptions[key as keyof ExportOptions]}
                  onCheckedChange={(checked) => 
                    setExportOptions({ ...exportOptions, [key]: checked })
                  }
                />
                <Icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Export Button */}
        <Button 
          onClick={exportToPDF} 
          className="w-full gap-2"
          disabled={isExporting}
        >
          {isExporting ? (
            <>
              <Download className="w-4 h-4 animate-bounce" />
              Generating Report...
            </>
          ) : (
            <>
              <Printer className="w-4 h-4" />
              Generate & Print Report
            </>
          )}
        </Button>

        {/* Info */}
        <div className="p-3 rounded-lg bg-muted/50 border">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <p className="text-xs text-muted-foreground">
              Reports include all tracked claims, EVV discrepancies, and actionable 
              recommendations. Perfect for board meetings, audits, and internal reviews.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
