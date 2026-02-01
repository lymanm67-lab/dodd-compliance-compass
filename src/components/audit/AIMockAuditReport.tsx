import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  Sparkles,
  ClipboardCheck,
  TrendingUp,
  Calendar,
  Printer
} from "lucide-react";
import { toast } from "sonner";
import html2canvas from "html2canvas";

interface AuditFinding {
  category: string;
  status: "compliant" | "needs_attention" | "critical";
  score: number;
  maxScore: number;
  findings: string[];
  recommendations: string[];
  oacReference?: string;
}

interface AuditReportProps {
  findings: AuditFinding[];
  overallScore: number;
  completedAt: string;
  agencyName?: string;
}

export function AIMockAuditReport({ findings, overallScore, completedAt, agencyName }: AuditReportProps) {
  const [isExporting, setIsExporting] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "compliant":
        return <CheckCircle2 className="h-5 w-5 text-primary" />;
      case "needs_attention":
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case "critical":
        return <XCircle className="h-5 w-5 text-destructive" />;
      default:
        return null;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-primary";
    if (score >= 70) return "text-amber-500";
    return "text-destructive";
  };

  const getGrade = (score: number) => {
    if (score >= 95) return { grade: "A+", label: "Excellent" };
    if (score >= 90) return { grade: "A", label: "Very Good" };
    if (score >= 85) return { grade: "B+", label: "Good" };
    if (score >= 80) return { grade: "B", label: "Satisfactory" };
    if (score >= 75) return { grade: "C+", label: "Needs Improvement" };
    if (score >= 70) return { grade: "C", label: "Fair" };
    return { grade: "D", label: "Critical Attention Needed" };
  };

  const gradeInfo = getGrade(overallScore);

  const exportToPDF = async () => {
    setIsExporting(true);
    
    try {
      const reportElement = document.getElementById("audit-report-content");
      if (!reportElement) throw new Error("Report element not found");

      const canvas = await html2canvas(reportElement, {
        scale: 2,
        backgroundColor: "#ffffff",
        logging: false
      });

      // Create PDF-like download (as image for now)
      const link = document.createElement("a");
      link.download = `Mock_Audit_Report_${new Date().toISOString().split("T")[0]}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      toast.success("Report exported successfully!");
    } catch (error) {
      toast.error("Failed to export report");
    } finally {
      setIsExporting(false);
    }
  };

  const printReport = () => {
    window.print();
  };

  const criticalCount = findings.filter(f => f.status === "critical").length;
  const attentionCount = findings.filter(f => f.status === "needs_attention").length;
  const compliantCount = findings.filter(f => f.status === "compliant").length;

  // Generate AI-powered recommendations based on findings
  const generatePriorityActions = () => {
    const criticalFindings = findings.filter(f => f.status === "critical");
    const attentionFindings = findings.filter(f => f.status === "needs_attention");

    const actions = [];

    criticalFindings.forEach(f => {
      f.recommendations.forEach(rec => {
        actions.push({ priority: "critical", category: f.category, action: rec });
      });
    });

    attentionFindings.forEach(f => {
      f.recommendations.forEach(rec => {
        actions.push({ priority: "medium", category: f.category, action: rec });
      });
    });

    return actions.slice(0, 10); // Top 10 priority actions
  };

  const priorityActions = generatePriorityActions();

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-wrap gap-2 justify-end print:hidden">
        <Button variant="outline" onClick={printReport}>
          <Printer className="h-4 w-4 mr-2" />
          Print
        </Button>
        <Button onClick={exportToPDF} disabled={isExporting}>
          <Download className="h-4 w-4 mr-2" />
          {isExporting ? "Exporting..." : "Export PDF"}
        </Button>
      </div>

      {/* Report Content */}
      <div id="audit-report-content" className="space-y-6 bg-background p-6 rounded-lg">
        {/* Header */}
        <div className="text-center border-b pb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <ClipboardCheck className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">Mock Audit Report</h1>
          </div>
          <p className="text-muted-foreground">Ohio DODD Compliance Assessment</p>
          {agencyName && <p className="font-medium mt-2">{agencyName}</p>}
          <p className="text-sm text-muted-foreground">
            Generated: {new Date(completedAt).toLocaleDateString()} at {new Date(completedAt).toLocaleTimeString()}
          </p>
        </div>

        {/* Overall Score */}
        <Card className="border-2">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Overall Compliance Score</p>
                <p className={`text-5xl font-bold ${getScoreColor(overallScore)}`}>
                  {overallScore}%
                </p>
                <Badge className="mt-2" variant={overallScore >= 80 ? "default" : "destructive"}>
                  Grade: {gradeInfo.grade} - {gradeInfo.label}
                </Badge>
              </div>
              
              <div className="flex-1 max-w-md">
                <Progress value={overallScore} className="h-4 mb-4" />
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded bg-primary/10">
                    <p className="text-lg font-bold text-primary">{compliantCount}</p>
                    <p className="text-xs text-muted-foreground">Compliant</p>
                  </div>
                  <div className="p-2 rounded bg-amber-500/10">
                    <p className="text-lg font-bold text-amber-500">{attentionCount}</p>
                    <p className="text-xs text-muted-foreground">Needs Attention</p>
                  </div>
                  <div className="p-2 rounded bg-destructive/10">
                    <p className="text-lg font-bold text-destructive">{criticalCount}</p>
                    <p className="text-xs text-muted-foreground">Critical</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Priority Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI-Generated Priority Actions
            </CardTitle>
            <CardDescription>
              Top recommendations to improve your compliance score
            </CardDescription>
          </CardHeader>
          <CardContent>
            {priorityActions.length === 0 ? (
              <div className="text-center py-4">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-primary" />
                <p>Excellent! No critical actions required.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {priorityActions.map((action, idx) => (
                  <div 
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-lg ${
                      action.priority === "critical" 
                        ? "bg-destructive/10 border border-destructive/20" 
                        : "bg-amber-500/10 border border-amber-500/20"
                    }`}
                  >
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-background flex items-center justify-center text-sm font-bold">
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <Badge variant="outline" className="mb-1">{action.category}</Badge>
                      <p className="text-sm">{action.action}</p>
                    </div>
                    <Badge variant={action.priority === "critical" ? "destructive" : "secondary"}>
                      {action.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detailed Findings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Detailed Findings by Category
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {findings.map((finding, idx) => (
              <div key={idx} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(finding.status)}
                    <h4 className="font-semibold">{finding.category}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {finding.score}/{finding.maxScore}
                    </span>
                    <Badge 
                      variant={
                        finding.status === "compliant" ? "default" :
                        finding.status === "needs_attention" ? "secondary" : "destructive"
                      }
                    >
                      {Math.round((finding.score / finding.maxScore) * 100)}%
                    </Badge>
                  </div>
                </div>
                
                <Progress 
                  value={(finding.score / finding.maxScore) * 100} 
                  className="h-2 mb-3"
                />

                {finding.oacReference && (
                  <p className="text-xs text-muted-foreground mb-2">
                    Reference: {finding.oacReference}
                  </p>
                )}

                {finding.findings.length > 0 && (
                  <div className="mb-3">
                    <p className="text-sm font-medium mb-1">Findings:</p>
                    <ul className="text-sm text-muted-foreground list-disc list-inside">
                      {finding.findings.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {finding.recommendations.length > 0 && (
                  <div className="p-3 rounded bg-muted">
                    <p className="text-sm font-medium mb-1 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Recommendations:
                    </p>
                    <ul className="text-sm text-muted-foreground list-disc list-inside">
                      {finding.recommendations.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Recommended Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-4 p-3 rounded-lg bg-destructive/10">
                <span className="font-bold">Immediate (0-7 days)</span>
                <span className="text-sm">Address all critical findings</span>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-lg bg-amber-500/10">
                <span className="font-bold">Short-term (1-4 weeks)</span>
                <span className="text-sm">Resolve attention-needed items</span>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-lg bg-primary/10">
                <span className="font-bold">Ongoing (Monthly)</span>
                <span className="text-sm">Re-run mock audit to track progress</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground border-t pt-6">
          <p>This report was generated by FDC Compliance Compass</p>
          <p>For official DODD audits, please contact your county board representative.</p>
        </div>
      </div>
    </div>
  );
}
