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
import { useDemo } from "@/contexts/DemoContext";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { demoComplianceReportData, scenarioReportData } from "@/data/demoComplianceReport";
import { useDemoScenarioState } from "@/components/DemoSettingsPanel";
import { scenarioConfigs } from "@/components/DemoScenarios";
import fdcLogo from "@/assets/fdc-logo.png";
import {
  FileText,
  Printer,
  Shield,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  User,
  TrendingUp,
  Search,
  Eye,
  ClipboardCheck,
  Zap,
  ListChecks,
  FlaskConical,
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
  const { isDemoMode } = useDemo();
  const { scenario } = useDemoScenarioState();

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
  const [usingDemoData, setUsingDemoData] = useState(false);

  const loadDemoData = () => {
    const scenarioData = scenario && scenarioReportData[scenario] 
      ? { ...demoComplianceReportData, ...scenarioReportData[scenario] }
      : demoComplianceReportData;
    
    const scores = scenario && scenarioConfigs[scenario]
      ? scenarioConfigs[scenario].reportScores
      : { sitePrepScore: 78, trainingScore: 85, documentationScore: 72, staffingScore: 88 };

    setReportData({
      ...scenarioData,
      ...scores,
    });
    setUsingDemoData(true);
    toast({
      title: "Demo Data Loaded",
      description: scenario 
        ? `Loaded ${scenario.replace("-", " ")} scenario data`
        : "Sample compliance report data has been loaded",
    });
  };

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
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-primary/10 text-primary border border-primary/20">PDF Export</Badge>
              {isDemoMode && usingDemoData && <DemoDataIndicator />}
            </div>
            <h1 className="text-lg sm:text-2xl md:text-3xl font-display font-bold text-foreground flex items-center gap-2 whitespace-nowrap">
              <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary shrink-0" />
              Compliance Report
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Generate a comprehensive compliance status report
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isDemoMode && !showReport && (
              <Button 
                variant="outline" 
                onClick={loadDemoData}
                className="gap-2 border-amber-500/50 text-amber-600 hover:bg-amber-50"
              >
                <FlaskConical className="h-4 w-4" />
                Load Demo Data
              </Button>
            )}
            {showReport && (
              <Button onClick={handlePrint} className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Printer className="h-4 w-4 mr-2" />
                Print Report
              </Button>
            )}
          </div>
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

              <Button onClick={handleGenerateReport} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                <FileText className="h-4 w-4 mr-2" />
                Generate Compliance Report
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Generated Report */
          <div ref={printRef}>
            {/* Print Header with FOCUS Branding */}
            <div className="hidden print:block mb-6 pb-4 border-b-4 border-[#1e3a5f]">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <img src={fdcLogo} alt="FDC Logo" className="w-14 h-auto" />
                  <div>
                    <h1 className="text-lg font-bold text-[#1e3a5f]">Focused Driven Compliance Advisors, LLC</h1>
                    <p className="text-sm text-[#f59e0b] font-semibold">Compliance Compass App</p>
                  </div>
                </div>
                <div className="text-right text-sm">
                  <h2 className="text-lg font-bold text-[#1e3a5f]">Compliance Status Report</h2>
                  <p className="text-gray-600">{format(new Date(reportData.reportDate), "MMMM d, yyyy")}</p>
                </div>
              </div>
              
              {/* FOCUS Framework Banner */}
              <div className="mt-4 p-3 bg-gradient-to-r from-[#f0f7ff] to-[#fff7ed] border border-[#1e3a5f] rounded-lg">
                <p className="text-xs font-bold text-[#1e3a5f] text-center mb-2">The FOCUS Framework™</p>
                <div className="flex justify-between text-[10px] text-center">
                  <div className="flex-1 px-1">
                    <span className="font-bold text-[#1e3a5f]">F</span>
                    <span className="text-gray-600"> - Findings</span>
                  </div>
                  <div className="flex-1 px-1">
                    <span className="font-bold text-[#dc2626]">O</span>
                    <span className="text-gray-600"> - Observations</span>
                  </div>
                  <div className="flex-1 px-1">
                    <span className="font-bold text-[#f59e0b]">C</span>
                    <span className="text-gray-600"> - Compliance</span>
                  </div>
                  <div className="flex-1 px-1">
                    <span className="font-bold text-[#22c55e]">U</span>
                    <span className="text-gray-600"> - Urgent Actions</span>
                  </div>
                  <div className="flex-1 px-1">
                    <span className="font-bold text-[#8b5cf6]">S</span>
                    <span className="text-gray-600"> - Summary</span>
                  </div>
                </div>
              </div>
              
              {/* Agency Info */}
              <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                <div><strong>Agency:</strong> {reportData.agencyName}</div>
                <div><strong>Prepared By:</strong> {reportData.preparedBy}</div>
                <div><strong>Review Period:</strong> {reportData.reviewPeriod || "N/A"}</div>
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

            {/* FOCUS Framework Visual - Screen Only */}
            <Card className="mb-6 print:hidden bg-gradient-to-r from-primary/5 to-blue-500/5 border-primary/20">
              <CardContent className="pt-6">
                <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5" />
                  The FOCUS Framework™
                </h3>
                <div className="grid grid-cols-5 gap-2 text-center text-sm">
                  <div className="p-3 rounded-lg bg-primary/10 border-l-4 border-primary">
                    <Search className="h-5 w-5 mx-auto mb-1 text-primary" />
                    <p className="font-bold text-primary">F</p>
                    <p className="text-xs text-muted-foreground">Findings Overview</p>
                  </div>
                  <div className="p-3 rounded-lg bg-blue-500/10 border-l-4 border-blue-500">
                    <Eye className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                    <p className="font-bold text-blue-500">O</p>
                    <p className="text-xs text-muted-foreground">Observations</p>
                  </div>
                  <div className="p-3 rounded-lg bg-sky-500/10 border-l-4 border-sky-500">
                    <ClipboardCheck className="h-5 w-5 mx-auto mb-1 text-sky-500" />
                    <p className="font-bold text-sky-500">C</p>
                    <p className="text-xs text-muted-foreground">Compliance Status</p>
                  </div>
                  <div className="p-3 rounded-lg bg-green-500/10 border-l-4 border-green-500">
                    <Zap className="h-5 w-5 mx-auto mb-1 text-green-500" />
                    <p className="font-bold text-green-500">U</p>
                    <p className="text-xs text-muted-foreground">Urgent Actions</p>
                  </div>
                  <div className="p-3 rounded-lg bg-indigo-500/10 border-l-4 border-indigo-500">
                    <ListChecks className="h-5 w-5 mx-auto mb-1 text-indigo-500" />
                    <p className="font-bold text-indigo-500">S</p>
                    <p className="text-xs text-muted-foreground">Summary & Next</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* F - FINDINGS: Overall Score */}
            <Card className="mb-6 print:shadow-none print:border-2 print:border-l-4 print:border-l-[#2563eb]">
              <CardHeader className="bg-primary/5 print:bg-gray-50">
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Search className="h-5 w-5" />
                  F - Findings Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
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

            {/* O - OBSERVATIONS: Score Breakdown */}
            <Card className="mb-6 print:shadow-none print:border-2 print:border-l-4 print:border-l-[#3b82f6]">
              <CardHeader className="bg-blue-500/5 print:bg-gray-50">
                <CardTitle className="flex items-center gap-2 text-blue-600">
                  <Eye className="h-5 w-5" />
                  O - Observations & Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Site Prep", score: reportData.sitePrepScore, icon: Shield },
                    { label: "Training", score: reportData.trainingScore, icon: CheckCircle2 },
                    { label: "Documentation", score: reportData.documentationScore, icon: FileText },
                    { label: "Staffing", score: reportData.staffingScore, icon: User },
                  ].map((item) => (
                    <div key={item.label} className={`${getScoreBg(item.score)} rounded-lg p-4 text-center`}>
                      <item.icon className={`h-8 w-8 mx-auto mb-2 ${getScoreColor(item.score)}`} />
                      <h4 className="font-semibold text-sm">{item.label}</h4>
                      <p className={`text-2xl font-bold ${getScoreColor(item.score)}`}>{item.score}%</p>
                      <div className="mt-2">{getScoreIcon(item.score)}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* C - COMPLIANCE STATUS: Executive Summary & Strengths */}
            <Card className="mb-6 print:shadow-none print:border-2 print:border-l-4 print:border-l-[#0ea5e9]">
              <CardHeader className="bg-sky-500/5 print:bg-gray-50">
                <CardTitle className="flex items-center gap-2 text-sky-600">
                  <ClipboardCheck className="h-5 w-5" />
                  C - Compliance Status
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {reportData.executiveSummary && (
                  <div>
                    <h4 className="font-semibold text-primary mb-2">Executive Summary</h4>
                    <p className="whitespace-pre-wrap text-muted-foreground">{reportData.executiveSummary}</p>
                  </div>
                )}
                {reportData.strengths && (
                  <div className="p-4 rounded-lg bg-[hsl(var(--traffic-green))]/10 border-l-4 border-[hsl(var(--traffic-green))]">
                    <h4 className="font-semibold text-[hsl(var(--traffic-green))] mb-2 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Key Strengths
                    </h4>
                    <p className="whitespace-pre-wrap">{reportData.strengths}</p>
                  </div>
                )}
                {reportData.areasForImprovement && (
                  <div className="p-4 rounded-lg bg-traffic-yellow/10 border-l-4 border-traffic-yellow">
                    <h4 className="font-semibold text-traffic-yellow mb-2 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Areas for Improvement
                    </h4>
                    <p className="whitespace-pre-wrap">{reportData.areasForImprovement}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* U - URGENT ACTIONS: Action Items */}
            {reportData.actionItems && (
              <Card className="mb-6 print:shadow-none print:border-2 print:border-l-4 print:border-l-[#22c55e]">
                <CardHeader className="bg-green-500/5 print:bg-gray-50">
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <Zap className="h-5 w-5" />
                    U - Urgent Actions Needed
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="whitespace-pre-wrap">{reportData.actionItems}</p>
                </CardContent>
              </Card>
            )}

            {/* S - SUMMARY: Notes & Next Steps */}
            {reportData.notes && (
              <Card className="mb-6 print:shadow-none print:border-2 print:border-l-4 print:border-l-[#6366f1]">
                <CardHeader className="bg-indigo-500/5 print:bg-gray-50">
                  <CardTitle className="flex items-center gap-2 text-indigo-600">
                    <ListChecks className="h-5 w-5" />
                    S - Summary & Next Steps
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="whitespace-pre-wrap">{reportData.notes}</p>
                </CardContent>
              </Card>
            )}

            {/* Print Footer */}
            <div className="hidden print:block mt-6 pt-4 border-t-2 border-[#1e3a5f]">
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#1e3a5f] font-semibold">Focused Driven Compliance Advisors, LLC | Compliance Compass App</span>
                <span className="text-gray-500">Generated: {format(new Date(), "MMMM d, yyyy")}</span>
              </div>
              <p className="text-center text-xs text-gray-400 mt-2">www.focusdrivencompliance.com • Part of the CoachLyman Family</p>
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
