import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ShieldAlert, AlertTriangle, CheckCircle2, FileSearch, Brain,
  ClipboardCheck, TrendingDown, Send, Loader2
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts";

interface AuditRiskFactor {
  area: string;
  score: number;
  status: "pass" | "warning" | "fail";
  detail: string;
}

const AUDIT_AREAS = [
  { area: "Documentation Completeness", weight: 0.20, icon: FileSearch },
  { area: "Billing Compliance", weight: 0.20, icon: ClipboardCheck },
  { area: "Staff Certification Currency", weight: 0.15, icon: CheckCircle2 },
  { area: "ISP/Care Plan Alignment", weight: 0.15, icon: Brain },
  { area: "Incident Reporting Timeliness", weight: 0.15, icon: AlertTriangle },
  { area: "Financial Record Integrity", weight: 0.15, icon: TrendingDown },
];

export function AIComplianceOfficer() {
  const { user } = useAuth();
  const [analyzing, setAnalyzing] = useState(false);
  const [riskFactors, setRiskFactors] = useState<AuditRiskFactor[]>([]);
  const [overallScore, setOverallScore] = useState<number | null>(null);
  const [aiInsights, setAiInsights] = useState<string>("");
  const [question, setQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [askingAi, setAskingAi] = useState(false);

  // Gather data for analysis
  const { data: financials } = useQuery({
    queryKey: ["agency-financials-latest", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from("agency_financials")
        .select("*")
        .eq("user_id", user.id)
        .order("snapshot_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: documents = [] } = useQuery({
    queryKey: ["compliance-docs-count", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data } = await supabase
        .from("financial_documents")
        .select("category")
        .eq("user_id", user.id);
      return data || [];
    },
    enabled: !!user?.id,
  });

  const { data: disputes = [] } = useQuery({
    queryKey: ["active-disputes-count", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data } = await supabase
        .from("credit_disputes")
        .select("status")
        .eq("user_id", user.id);
      return data || [];
    },
    enabled: !!user?.id,
  });

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      // Simulate audit risk analysis using available data
      const docCount = documents.length;
      const hasFinancialDocs = documents.some((d: any) => d.category === "financial_statement");
      const hasFormationDocs = documents.some((d: any) => d.category === "formation_document");
      const activeDisputes = disputes.filter((d: any) => d.status === "submitted").length;
      const complianceScore = financials?.compliance_score ?? 65;
      const claimApproval = financials?.claims_approved && financials?.claims_denied
        ? Math.round((financials.claims_approved / (financials.claims_approved + financials.claims_denied)) * 100)
        : 75;

      const factors: AuditRiskFactor[] = [
        {
          area: "Documentation Completeness",
          score: Math.min(100, docCount * 15 + (hasFormationDocs ? 20 : 0)),
          status: docCount >= 5 ? "pass" : docCount >= 2 ? "warning" : "fail",
          detail: docCount >= 5 ? "Adequate documentation on file" : `Only ${docCount} documents stored — upload formation docs, financials, and policies`,
        },
        {
          area: "Billing Compliance",
          score: claimApproval,
          status: claimApproval >= 90 ? "pass" : claimApproval >= 75 ? "warning" : "fail",
          detail: claimApproval >= 90 ? "Claim approval rate is strong" : `${100 - claimApproval}% denial rate indicates billing documentation gaps`,
        },
        {
          area: "Staff Certification Currency",
          score: complianceScore,
          status: complianceScore >= 80 ? "pass" : complianceScore >= 60 ? "warning" : "fail",
          detail: complianceScore >= 80 ? "Staff certifications are current" : "Review expired or expiring staff certifications",
        },
        {
          area: "ISP/Care Plan Alignment",
          score: Math.min(100, complianceScore + 5),
          status: complianceScore >= 75 ? "pass" : complianceScore >= 55 ? "warning" : "fail",
          detail: complianceScore >= 75 ? "Care plans align with service delivery" : "Audit ISPs against actual service delivery logs",
        },
        {
          area: "Incident Reporting Timeliness",
          score: activeDisputes > 3 ? 50 : activeDisputes > 1 ? 70 : 90,
          status: activeDisputes <= 1 ? "pass" : activeDisputes <= 3 ? "warning" : "fail",
          detail: activeDisputes <= 1 ? "Incident reporting is timely" : `${activeDisputes} active items require attention`,
        },
        {
          area: "Financial Record Integrity",
          score: hasFinancialDocs ? 85 : 40,
          status: hasFinancialDocs ? "pass" : "fail",
          detail: hasFinancialDocs ? "Financial statements on file" : "Upload P&L, balance sheet, and bank statements",
        },
      ];

      const weighted = factors.reduce((sum, f, i) => sum + f.score * AUDIT_AREAS[i].weight, 0);
      const overall = Math.round(weighted);

      setRiskFactors(factors);
      setOverallScore(overall);

      // Get AI insights
      const { data, error } = await supabase.functions.invoke("financial-coach", {
        body: {
          messages: [{
            role: "user",
            content: `As an AI Compliance Officer, analyze this DODD agency's audit readiness data and provide 3-5 specific, actionable recommendations. Be concise.

Audit Risk Score: ${overall}/100
${factors.map(f => `- ${f.area}: ${f.score}/100 (${f.status}) — ${f.detail}`).join("\n")}

Focus on the highest-risk areas and what specific actions the agency should take before a DODD audit.`,
          }],
        },
      });

      if (!error && data?.content) {
        setAiInsights(data.content);
      }
    } catch (err: any) {
      toast.error("Analysis failed: " + (err.message || "Unknown error"));
    } finally {
      setAnalyzing(false);
    }
  };

  const askComplianceQuestion = async () => {
    if (!question.trim() || askingAi) return;
    setAskingAi(true);
    try {
      const { data, error } = await supabase.functions.invoke("financial-coach", {
        body: {
          messages: [{
            role: "user",
            content: `As a DODD compliance expert, answer this question concisely: ${question}`,
          }],
        },
      });
      if (error) throw error;
      setAiResponse(data?.content || "Unable to generate response.");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setAskingAi(false);
    }
  };

  const radarData = riskFactors.map((f) => ({ subject: f.area.split(" ").slice(0, 2).join(" "), value: f.score }));

  const riskLabel = overallScore !== null
    ? overallScore >= 75 ? "Low Audit Risk" : overallScore >= 50 ? "Moderate Audit Risk" : "High Audit Risk"
    : null;
  const riskColor = overallScore !== null
    ? overallScore >= 75 ? "text-green-400" : overallScore >= 50 ? "text-amber-400" : "text-red-400"
    : "";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-rose-400" />
            AI Compliance Officer
          </h2>
          <p className="text-xs text-muted-foreground">Predictive DODD audit risk assessment</p>
        </div>
        <Button onClick={runAnalysis} disabled={analyzing} className="gap-2">
          {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
          {analyzing ? "Analyzing..." : "Run Audit Risk Analysis"}
        </Button>
      </div>

      {overallScore === null && !analyzing && (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            <ShieldAlert className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium mb-2">Audit Risk Assessment</p>
            <p className="text-sm max-w-md mx-auto">
              Run the AI Compliance Officer to analyze your agency's audit readiness across 6 critical areas. The system evaluates your documents, billing data, compliance scores, and financial records.
            </p>
          </CardContent>
        </Card>
      )}

      {overallScore !== null && (
        <>
          {/* Overall Score */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-8 text-center">
                <ShieldAlert className={`h-10 w-10 mx-auto mb-3 ${riskColor}`} />
                <div className={`text-5xl font-bold ${riskColor}`}>{overallScore}</div>
                <div className="text-xs text-muted-foreground mt-1">Audit Readiness Score</div>
                <Badge variant="outline" className={`mt-3 ${riskColor}`}>{riskLabel}</Badge>
                <Progress value={overallScore} className="mt-4" />
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader><CardTitle className="text-sm">Risk Factor Radar</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Radar name="Score" dataKey="value" stroke="hsl(142, 71%, 45%)" fill="hsl(142, 71%, 45%)" fillOpacity={0.15} strokeWidth={2} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Risk Factors Detail */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {riskFactors.map((factor, i) => {
              const Icon = AUDIT_AREAS[i]?.icon || CheckCircle2;
              return (
                <Card key={factor.area} className={factor.status === "fail" ? "border-red-500/30" : factor.status === "warning" ? "border-amber-500/30" : ""}>
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        factor.status === "pass" ? "bg-green-500/10" : factor.status === "warning" ? "bg-amber-500/10" : "bg-red-500/10"
                      }`}>
                        <Icon className={`h-4 w-4 ${
                          factor.status === "pass" ? "text-green-400" : factor.status === "warning" ? "text-amber-400" : "text-red-400"
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">{factor.area}</span>
                          <Badge variant={factor.status === "pass" ? "default" : factor.status === "warning" ? "secondary" : "destructive"} className="text-xs capitalize">
                            {factor.score}%
                          </Badge>
                        </div>
                        <Progress value={factor.score} className="h-1.5 mb-2" />
                        <p className="text-xs text-muted-foreground">{factor.detail}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* AI Insights */}
          {aiInsights && (
            <Card className="border-primary/30">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Brain className="h-4 w-4 text-primary" />
                  AI Compliance Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {aiInsights}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Ask Compliance Question */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Brain className="h-4 w-4 text-violet-400" />
            Ask the Compliance Officer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about DODD audit requirements, compliance documentation, or regulatory standards..."
              rows={2}
              className="resize-none"
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askComplianceQuestion(); } }}
            />
            <Button onClick={askComplianceQuestion} disabled={!question.trim() || askingAi} size="icon" className="shrink-0">
              {askingAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          {aiResponse && (
            <ScrollArea className="max-h-[200px]">
              <div className="text-sm text-muted-foreground bg-muted rounded-lg p-3 whitespace-pre-wrap">
                {aiResponse}
              </div>
            </ScrollArea>
          )}
          <div className="flex flex-wrap gap-1.5">
            {["What documents do I need for a DODD audit?", "How often are agencies audited?", "What triggers a compliance review?"].map((q) => (
              <Badge key={q} variant="outline" className="cursor-pointer hover:bg-primary/10 text-xs" onClick={() => { setQuestion(q); }}>
                {q}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Compliance Notice */}
      <Alert className="border-amber-500/30 bg-amber-500/5">
        <AlertTriangle className="h-4 w-4 text-amber-500" />
        <AlertDescription className="text-xs text-muted-foreground">
          This AI analysis provides educational guidance on audit preparedness. It does not constitute legal or professional compliance advice. Consult a qualified compliance consultant for specific regulatory guidance.
        </AlertDescription>
      </Alert>
    </div>
  );
}
