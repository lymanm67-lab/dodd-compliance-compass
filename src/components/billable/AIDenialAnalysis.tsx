import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Brain, 
  AlertTriangle, 
  Lightbulb, 
  TrendingDown,
  CheckCircle2,
  Loader2,
  RefreshCw,
  FileText,
  Target,
  Zap
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { supabase } from "@/integrations/supabase/client";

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

interface AnalysisResult {
  summary: string;
  patterns: {
    issue: string;
    frequency: string;
    impact: string;
    severity: "high" | "medium" | "low";
  }[];
  recommendations: {
    action: string;
    priority: "immediate" | "short-term" | "long-term";
    expectedImpact: string;
  }[];
  riskScore: number;
  potentialRecovery: number;
  analyzedAt: string;
}

export function AIDenialAnalysis() {
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useLocalStorage<AnalysisResult | null>("denial-analysis-result", null);

  const deniedClaims = useMemo(() => 
    claims.filter(c => c.status === "denied"), 
    [claims]
  );

  const denialStats = useMemo(() => {
    const total = claims.length;
    const denied = deniedClaims.length;
    const rate = total > 0 ? Math.round((denied / total) * 100) : 0;
    const totalLost = deniedClaims.reduce((sum, c) => sum + c.amount, 0);
    
    // Group by denial reason
    const reasonCounts: Record<string, number> = {};
    deniedClaims.forEach(c => {
      const reason = c.denialReason || "Unknown";
      reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
    });

    const topReasons = Object.entries(reasonCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { total, denied, rate, totalLost, topReasons };
  }, [claims, deniedClaims]);

  const runAnalysis = async () => {
    if (deniedClaims.length === 0) {
      toast.error("No denied claims to analyze");
      return;
    }

    setIsAnalyzing(true);

    try {
      // Prepare claim data for analysis
      const claimData = deniedClaims.map(c => ({
        serviceType: c.serviceType,
        amount: c.amount,
        denialReason: c.denialReason || "Not specified",
        evvMatched: c.evvMatched,
        serviceDate: c.serviceDate,
      }));

      const { data, error } = await supabase.functions.invoke("analyze-denials", {
        body: { 
          claims: claimData,
          totalClaims: claims.length,
          denialRate: denialStats.rate,
        },
      });

      if (error) throw error;

      setAnalysis({
        ...data,
        analyzedAt: new Date().toISOString(),
      });

      toast.success("Analysis complete!");
    } catch (error: any) {
      console.error("Analysis error:", error);
      toast.error(error.message || "Failed to analyze denials");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "immediate": return "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400";
      case "short-term": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "long-term": return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "text-rose-600";
      case "medium": return "text-amber-600";
      case "low": return "text-emerald-600";
      default: return "text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold">AI Denial Analysis</h2>
                <p className="text-sm text-muted-foreground">
                  Powered by Lovable AI to identify patterns and reduce denials
                </p>
              </div>
            </div>
            <Button 
              onClick={runAnalysis} 
              disabled={isAnalyzing || deniedClaims.length === 0}
              className="gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Analyze Denials
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              <span className="text-xs text-muted-foreground">Denied Claims</span>
            </div>
            <p className="text-2xl font-bold">{denialStats.denied}</p>
            <p className="text-xs text-muted-foreground">of {denialStats.total} total</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-amber-500" />
              <span className="text-xs text-muted-foreground">Denial Rate</span>
            </div>
            <p className="text-2xl font-bold">{denialStats.rate}%</p>
            <Badge variant={denialStats.rate <= 5 ? "default" : "destructive"} className="mt-1 text-xs">
              {denialStats.rate <= 5 ? "Healthy" : "High"}
            </Badge>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-destructive" />
              <span className="text-xs text-muted-foreground">Revenue Lost</span>
            </div>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(denialStats.totalLost)}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-emerald-500" />
              <span className="text-xs text-muted-foreground">Recovery Potential</span>
            </div>
            <p className="text-2xl font-bold text-emerald-600">
              {analysis ? formatCurrency(analysis.potentialRecovery) : "--"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Denial Reasons */}
      {denialStats.topReasons.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Denial Reasons</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {denialStats.topReasons.map(([reason, count], index) => (
                <div key={reason} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-6">{index + 1}.</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">{reason}</span>
                      <span className="text-sm font-medium">{count} claims</span>
                    </div>
                    <Progress 
                      value={(count / denialStats.denied) * 100} 
                      className="h-2"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis Results */}
      {analysis && (
        <>
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-600" />
                  <CardTitle className="text-base">AI Analysis Summary</CardTitle>
                </div>
                <Badge variant="outline" className="text-xs">
                  {new Date(analysis.analyzedAt).toLocaleDateString()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                {analysis.summary}
              </p>
              
              {/* Risk Score */}
              <div className="p-4 rounded-lg bg-muted/50 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Denial Risk Score</span>
                  <span className="text-lg font-bold">{analysis.riskScore}/100</span>
                </div>
                <Progress 
                  value={analysis.riskScore} 
                  className={`h-3 ${
                    analysis.riskScore >= 70 ? "[&>div]:bg-rose-500" :
                    analysis.riskScore >= 40 ? "[&>div]:bg-amber-500" :
                    "[&>div]:bg-emerald-500"
                  }`}
                />
              </div>
            </CardContent>
          </Card>

          {/* Identified Patterns */}
          {analysis.patterns.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Identified Patterns
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysis.patterns.map((pattern, index) => (
                    <div key={index} className="p-4 rounded-lg border">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-medium">{pattern.issue}</h4>
                        <Badge className={getSeverityColor(pattern.severity)}>
                          {pattern.severity} severity
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Frequency: </span>
                          <span>{pattern.frequency}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Impact: </span>
                          <span>{pattern.impact}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {analysis.recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  AI Recommendations
                </CardTitle>
                <CardDescription>
                  Actionable steps to reduce your denial rate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysis.recommendations.map((rec, index) => (
                    <div key={index} className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={getPriorityColor(rec.priority)}>
                            {rec.priority}
                          </Badge>
                        </div>
                        <p className="font-medium mb-1">{rec.action}</p>
                        <p className="text-sm text-muted-foreground">
                          Expected impact: {rec.expectedImpact}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Empty State */}
      {deniedClaims.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No Denied Claims!</h3>
            <p className="text-muted-foreground">
              Great job! You have no denied claims to analyze. Keep up the excellent work!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
