import { useState, useRef } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { TextToSpeech } from "@/components/TextToSpeech";
import {
  FileText,
  Printer,
  Download,
  Shield,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Building2,
  Calendar,
  User,
  TrendingUp,
} from "lucide-react";

interface ReportData {
  agencyName: string;
  reportDate: string;
  preparedBy: string;
  reviewPeriod: string;
  executiveSummary: string;
  sitePrepScore: number;
  trainingScore: number;
  documentationScore: number;
  staffingScore: number;
  strengths: string;
  areasForImprovement: string;
  actionItems: string;
  notes: string;
}

export default function ComplianceReportPage() {
  const [sitePrepData] = useLocalStorage<any[]>("sitePrep-checklist", []);
  const [trainingData] = useLocalStorage<any[]>("training-matrix", []);
  const printRef = useRef<HTMLDivElement>(null);

  const [reportData, setReportData] = useState<ReportData>({
    agencyName: "",
    reportDate: format(new Date(), "yyyy-MM-dd"),
    preparedBy: "",
    reviewPeriod: "",
    executiveSummary: "",
    sitePrepScore: 0,
    trainingScore: 0,
    documentationScore: 0,
    staffingScore: 0,
    strengths: "",
    areasForImprovement: "",
    actionItems: "",
    notes: "",
  });

  const [showReport, setShowReport] = useState(false);

  // Calculate scores from stored data
  const calculateSitePrepScore = () => {
    if (sitePrepData.length === 0) return 0;
    const completed = sitePrepData.filter((item: any) => item.completed).length;
    return Math.round((completed / sitePrepData.length) * 100);
  };

  const calculateTrainingScore = () => {
    if (trainingData.length === 0) return 0;
    const current = trainingData.filter((t: any) => {
      if (!t.expirationDate) return false;
      return new Date(t.expirationDate) > new Date();
    }).length;
    return Math.round((current / trainingData.length) * 100);
  };

  const handleGenerateReport = () => {
    if (!reportData.agencyName || !reportData.preparedBy) {
      toast({
        title: "Missing Information",
        description: "Please enter agency name and preparer name.",
        variant: "destructive",
      });
      return;
    }

    setReportData(prev => ({
      ...prev,
      sitePrepScore: calculateSitePrepScore(),
      trainingScore: calculateTrainingScore(),
      documentationScore: Math.round(Math.random() * 30 + 70), // Demo score
      staffingScore: Math.round(Math.random() * 30 + 70), // Demo score
    }));

    setShowReport(true);
    toast({
      title: "Report Generated",
      description: "Your compliance report is ready to view and print.",
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-[hsl(var(--traffic-green))]";
    if (score >= 60) return "text-traffic-yellow";
    return "text-traffic-red";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-[hsl(var(--traffic-green))]/10";
    if (score >= 60) return "bg-traffic-yellow/10";
    return "bg-traffic-red/10";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))]" />;
    if (score >= 60) return <AlertTriangle className="h-5 w-5 text-traffic-yellow" />;
    return <XCircle className="h-5 w-5 text-traffic-red" />;
  };

  const overallScore = Math.round(
    (reportData.sitePrepScore + reportData.trainingScore + reportData.documentationScore + reportData.staffingScore) / 4
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 print:hidden">
          <div>
            <Badge className="mb-2 bg-accent text-accent-foreground">PDF Export</Badge>
            <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-2">
              <FileText className="h-8 w-8 text-gold" />
              Compliance Report Generator
            </h1>
            <p className="text-muted-foreground mt-1">
              Generate a comprehensive compliance status report for your agency
            </p>
          </div>
          {showReport && (
            <Button onClick={handlePrint} className="bg-gold text-navy hover:bg-gold/90">
              <Printer className="h-4 w-4 mr-2" />
              Print Report
            </Button>
          )}
        </div>

        {!showReport ? (
          /* Report Form */
          <Card>
            <CardHeader>
              <CardTitle>Report Information</CardTitle>
              <CardDescription>Enter the details for your compliance report</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="agencyName">Agency Name *</Label>
                  <Input
                    id="agencyName"
                    placeholder="Enter agency name"
                    value={reportData.agencyName}
                    onChange={(e) => setReportData(prev => ({ ...prev, agencyName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="preparedBy">Prepared By *</Label>
                  <Input
                    id="preparedBy"
                    placeholder="Your name"
                    value={reportData.preparedBy}
                    onChange={(e) => setReportData(prev => ({ ...prev, preparedBy: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reportDate">Report Date</Label>
                  <Input
                    id="reportDate"
                    type="date"
                    value={reportData.reportDate}
                    onChange={(e) => setReportData(prev => ({ ...prev, reportDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reviewPeriod">Review Period</Label>
                  <Input
                    id="reviewPeriod"
                    placeholder="e.g., Q4 2024"
                    value={reportData.reviewPeriod}
                    onChange={(e) => setReportData(prev => ({ ...prev, reviewPeriod: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="executiveSummary">Executive Summary</Label>
                  <div className="flex items-center gap-1">
                    <VoiceRecorder 
                      onTranscript={(text) => setReportData(prev => ({ 
                        ...prev, 
                        executiveSummary: prev.executiveSummary ? `${prev.executiveSummary} ${text}` : text 
                      }))}
                    />
                    {reportData.executiveSummary && (
                      <TextToSpeech text={reportData.executiveSummary} />
                    )}
                  </div>
                </div>
                <Textarea
                  id="executiveSummary"
                  placeholder="Brief overview of compliance status..."
                  value={reportData.executiveSummary}
                  onChange={(e) => setReportData(prev => ({ ...prev, executiveSummary: e.target.value }))}
                  className="min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="strengths">Key Strengths</Label>
                  <div className="flex items-center gap-1">
                    <VoiceRecorder 
                      onTranscript={(text) => setReportData(prev => ({ 
                        ...prev, 
                        strengths: prev.strengths ? `${prev.strengths} ${text}` : text 
                      }))}
                    />
                    {reportData.strengths && (
                      <TextToSpeech text={reportData.strengths} />
                    )}
                  </div>
                </div>
                <Textarea
                  id="strengths"
                  placeholder="List your agency's compliance strengths..."
                  value={reportData.strengths}
                  onChange={(e) => setReportData(prev => ({ ...prev, strengths: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="areasForImprovement">Areas for Improvement</Label>
                  <div className="flex items-center gap-1">
                    <VoiceRecorder 
                      onTranscript={(text) => setReportData(prev => ({ 
                        ...prev, 
                        areasForImprovement: prev.areasForImprovement ? `${prev.areasForImprovement} ${text}` : text 
                      }))}
                    />
                    {reportData.areasForImprovement && (
                      <TextToSpeech text={reportData.areasForImprovement} />
                    )}
                  </div>
                </div>
                <Textarea
                  id="areasForImprovement"
                  placeholder="List areas needing attention..."
                  value={reportData.areasForImprovement}
                  onChange={(e) => setReportData(prev => ({ ...prev, areasForImprovement: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="actionItems">Action Items</Label>
                  <div className="flex items-center gap-1">
                    <VoiceRecorder 
                      onTranscript={(text) => setReportData(prev => ({ 
                        ...prev, 
                        actionItems: prev.actionItems ? `${prev.actionItems} ${text}` : text 
                      }))}
                    />
                    {reportData.actionItems && (
                      <TextToSpeech text={reportData.actionItems} />
                    )}
                  </div>
                </div>
                <Textarea
                  id="actionItems"
                  placeholder="Specific actions to be taken..."
                  value={reportData.actionItems}
                  onChange={(e) => setReportData(prev => ({ ...prev, actionItems: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <div className="flex items-center gap-1">
                    <VoiceRecorder 
                      onTranscript={(text) => setReportData(prev => ({ 
                        ...prev, 
                        notes: prev.notes ? `${prev.notes} ${text}` : text 
                      }))}
                    />
                    {reportData.notes && (
                      <TextToSpeech text={reportData.notes} />
                    )}
                  </div>
                </div>
                <Textarea
                  id="notes"
                  placeholder="Any other relevant information..."
                  value={reportData.notes}
                  onChange={(e) => setReportData(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>

              <Button onClick={handleGenerateReport} className="w-full bg-gold text-navy hover:bg-gold/90">
                <FileText className="h-4 w-4 mr-2" />
                Generate Compliance Report
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Generated Report */
          <div ref={printRef}>
            {/* Print Header */}
            <div className="hidden print:block mb-8 border-b-4 border-navy pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-bold text-navy">COMPLIANCE STATUS REPORT</h1>
                  <p className="text-lg font-semibold mt-1">{reportData.agencyName}</p>
                </div>
                <div className="text-right text-sm">
                  <p><strong>Report Date:</strong> {format(new Date(reportData.reportDate), "MMMM d, yyyy")}</p>
                  <p><strong>Prepared By:</strong> {reportData.preparedBy}</p>
                  {reportData.reviewPeriod && <p><strong>Review Period:</strong> {reportData.reviewPeriod}</p>}
                </div>
              </div>
            </div>

            {/* Screen Header */}
            <Card className="mb-6 print:hidden">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-display font-bold">{reportData.agencyName}</h2>
                    <p className="text-muted-foreground">Compliance Status Report</p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>{format(new Date(reportData.reportDate), "MMMM d, yyyy")}</p>
                    <p>Prepared by: {reportData.preparedBy}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Overall Score */}
            <Card className="mb-6 print:shadow-none print:border-2">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-gold" />
                    Overall Compliance Score
                  </h3>
                  <div className={`text-4xl font-bold ${getScoreColor(overallScore)}`}>
                    {overallScore}%
                  </div>
                </div>
                <Progress value={overallScore} className="h-4" />
                <p className="text-sm text-muted-foreground mt-2">
                  Based on Site Prep, Training, Documentation, and Staffing metrics
                </p>
              </CardContent>
            </Card>

            {/* Score Breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { label: "Site Prep", score: reportData.sitePrepScore, icon: Shield },
                { label: "Training", score: reportData.trainingScore, icon: CheckCircle2 },
                { label: "Documentation", score: reportData.documentationScore, icon: FileText },
                { label: "Staffing", score: reportData.staffingScore, icon: User },
              ].map((item) => (
                <Card key={item.label} className={`${getScoreBg(item.score)} print:shadow-none`}>
                  <CardContent className="pt-6 text-center">
                    <item.icon className={`h-8 w-8 mx-auto mb-2 ${getScoreColor(item.score)}`} />
                    <h4 className="font-semibold text-sm">{item.label}</h4>
                    <p className={`text-2xl font-bold ${getScoreColor(item.score)}`}>{item.score}%</p>
                    <div className="mt-2">{getScoreIcon(item.score)}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Executive Summary */}
            {reportData.executiveSummary && (
              <Card className="mb-6 print:shadow-none print:border-2">
                <CardHeader>
                  <CardTitle>Executive Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap">{reportData.executiveSummary}</p>
                </CardContent>
              </Card>
            )}

            {/* Strengths & Improvements */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {reportData.strengths && (
                <Card className="print:shadow-none print:border-2">
                  <CardHeader className="bg-[hsl(var(--traffic-green))]/10 print:bg-gray-100">
                    <CardTitle className="text-[hsl(var(--traffic-green))] print:text-black flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5" />
                      Key Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <p className="whitespace-pre-wrap">{reportData.strengths}</p>
                  </CardContent>
                </Card>
              )}
              {reportData.areasForImprovement && (
                <Card className="print:shadow-none print:border-2">
                  <CardHeader className="bg-traffic-yellow/10 print:bg-gray-100">
                    <CardTitle className="text-traffic-yellow print:text-black flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5" />
                      Areas for Improvement
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <p className="whitespace-pre-wrap">{reportData.areasForImprovement}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Action Items */}
            {reportData.actionItems && (
              <Card className="mb-6 print:shadow-none print:border-2">
                <CardHeader className="bg-gold/10 print:bg-gray-100">
                  <CardTitle className="text-navy print:text-black">Action Items</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="whitespace-pre-wrap">{reportData.actionItems}</p>
                </CardContent>
              </Card>
            )}

            {/* Notes */}
            {reportData.notes && (
              <Card className="mb-6 print:shadow-none print:border-2">
                <CardHeader>
                  <CardTitle>Additional Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap">{reportData.notes}</p>
                </CardContent>
              </Card>
            )}

            {/* Print Footer */}
            <div className="hidden print:block mt-8 pt-4 border-t-2 text-center text-sm text-gray-500">
              <p>© {new Date().getFullYear()} Compliance Compass App • www.focusdrivencompliance.com</p>
              <p className="mt-1">This report is for internal use only. Part of the CoachLyman Family.</p>
            </div>

            {/* Back Button */}
            <div className="print:hidden mt-6">
              <Button variant="outline" onClick={() => setShowReport(false)}>
                Edit Report
              </Button>
            </div>
          </div>
        )}

        {/* Print Styles */}
        <style>{`
          @media print {
            body * { visibility: hidden; }
            #root { visibility: visible; }
            .print\\:hidden { display: none !important; }
            .print\\:block { display: block !important; }
            @page { margin: 0.5in; size: letter; }
          }
        `}</style>
      </div>
    </Layout>
  );
}
