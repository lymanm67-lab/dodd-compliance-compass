import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Lightbulb,
  BarChart3,
  FileSearch,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Target,
  ClipboardList
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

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

interface DenialPattern {
  id: string;
  reason: string;
  code: string;
  count: number;
  percentage: number;
  amount: number;
  trend: "up" | "down" | "stable";
  severity: "high" | "medium" | "low";
  correctiveActions: CorrectiveAction[];
  resources: Resource[];
}

interface CorrectiveAction {
  id: string;
  title: string;
  description: string;
  priority: "immediate" | "short-term" | "ongoing";
  estimatedImpact: string;
}

interface Resource {
  title: string;
  url: string;
  type: "guide" | "form" | "training" | "policy";
}

// Common MITS denial codes and their details
const denialCodeDetails: Record<string, Omit<DenialPattern, "id" | "count" | "percentage" | "amount" | "trend">> = {
  "EVV_MISMATCH": {
    reason: "EVV Data Mismatch",
    code: "EVV-001",
    severity: "high",
    correctiveActions: [
      {
        id: "1",
        title: "Verify EVV records immediately",
        description: "Cross-reference service logs with EVV system entries. Check clock-in/out times and GPS data.",
        priority: "immediate",
        estimatedImpact: "Can recover 80% of denied claims"
      },
      {
        id: "2",
        title: "Staff training on EVV compliance",
        description: "Conduct refresher training on proper EVV usage, including mobile app procedures and manual entry protocols.",
        priority: "short-term",
        estimatedImpact: "Reduces future EVV denials by 60%"
      },
      {
        id: "3",
        title: "Implement EVV pre-submission audit",
        description: "Add daily EVV verification step before claims are submitted.",
        priority: "ongoing",
        estimatedImpact: "Prevents 90% of EVV-related denials"
      }
    ],
    resources: [
      { title: "EVV Requirements Guide", url: "https://dodd.ohio.gov/providers-and-certifications/evv", type: "guide" },
      { title: "EVV Training Videos", url: "https://dodd.ohio.gov/about-us/training", type: "training" }
    ]
  },
  "PRIOR_AUTH": {
    reason: "Missing/Invalid Prior Authorization",
    code: "PA-001",
    severity: "high",
    correctiveActions: [
      {
        id: "1",
        title: "Verify authorization before service",
        description: "Implement pre-service authorization check in scheduling system.",
        priority: "immediate",
        estimatedImpact: "Eliminates 100% of auth-related denials"
      },
      {
        id: "2",
        title: "Set up authorization tracking alerts",
        description: "Configure system alerts for expiring authorizations 30 days before end date.",
        priority: "short-term",
        estimatedImpact: "Reduces missed renewals by 95%"
      }
    ],
    resources: [
      { title: "Prior Authorization Guide", url: "https://dodd.ohio.gov/providers-and-certifications/billing", type: "guide" },
      { title: "Authorization Request Form", url: "https://dodd.ohio.gov/forms", type: "form" }
    ]
  },
  "DUPLICATE": {
    reason: "Duplicate Claim Submission",
    code: "DUP-001",
    severity: "medium",
    correctiveActions: [
      {
        id: "1",
        title: "Implement claim tracking system",
        description: "Use unique identifiers to track submitted claims and prevent duplicates.",
        priority: "immediate",
        estimatedImpact: "Eliminates duplicate submissions"
      },
      {
        id: "2",
        title: "Review submission workflows",
        description: "Audit current processes to identify where duplicates are being created.",
        priority: "short-term",
        estimatedImpact: "Reduces processing time by 20%"
      }
    ],
    resources: [
      { title: "MITS User Guide", url: "https://mits.odjfs.state.oh.us/", type: "guide" }
    ]
  },
  "TIMELY_FILING": {
    reason: "Timely Filing Limit Exceeded",
    code: "TFL-001",
    severity: "high",
    correctiveActions: [
      {
        id: "1",
        title: "Submit claims within 7 days of service",
        description: "Establish policy to submit claims within one week of service delivery.",
        priority: "immediate",
        estimatedImpact: "Prevents all timely filing denials"
      },
      {
        id: "2",
        title: "Set up claim aging reports",
        description: "Generate weekly reports of unbilled services to catch delays early.",
        priority: "short-term",
        estimatedImpact: "Identifies at-risk claims before deadline"
      }
    ],
    resources: [
      { title: "Billing Timelines", url: "https://dodd.ohio.gov/providers-and-certifications/billing", type: "policy" }
    ]
  },
  "INVALID_CODE": {
    reason: "Invalid Procedure/Service Code",
    code: "COD-001",
    severity: "medium",
    correctiveActions: [
      {
        id: "1",
        title: "Verify current code list",
        description: "Cross-reference procedure codes against current DODD fee schedule.",
        priority: "immediate",
        estimatedImpact: "Corrects 100% of code errors"
      },
      {
        id: "2",
        title: "Update billing software",
        description: "Ensure billing system has latest procedure code updates.",
        priority: "short-term",
        estimatedImpact: "Prevents future code-related denials"
      }
    ],
    resources: [
      { title: "Fee Schedule", url: "https://dodd.ohio.gov/providers-and-certifications/billing", type: "guide" },
      { title: "Procedure Code Updates", url: "https://dodd.ohio.gov/providers-and-certifications/billing", type: "policy" }
    ]
  },
  "ELIGIBILITY": {
    reason: "Member Not Eligible on Date of Service",
    code: "ELG-001",
    severity: "high",
    correctiveActions: [
      {
        id: "1",
        title: "Verify eligibility before each service",
        description: "Check Medicaid eligibility in MITS before providing services.",
        priority: "immediate",
        estimatedImpact: "Prevents all eligibility denials"
      },
      {
        id: "2",
        title: "Establish eligibility verification SOP",
        description: "Create standard procedure for daily eligibility checks.",
        priority: "short-term",
        estimatedImpact: "Reduces eligibility issues by 98%"
      }
    ],
    resources: [
      { title: "Eligibility Verification", url: "https://mits.odjfs.state.oh.us/", type: "guide" }
    ]
  },
  "UNIT_LIMIT": {
    reason: "Units Exceed Authorized Amount",
    code: "UNT-001",
    severity: "medium",
    correctiveActions: [
      {
        id: "1",
        title: "Track utilized units in real-time",
        description: "Monitor service units against authorization limits continuously.",
        priority: "immediate",
        estimatedImpact: "Prevents over-utilization denials"
      },
      {
        id: "2",
        title: "Request authorization increases proactively",
        description: "Submit increase requests when utilization reaches 75% of authorized units.",
        priority: "ongoing",
        estimatedImpact: "Ensures continuous coverage"
      }
    ],
    resources: [
      { title: "Unit Authorization Guide", url: "https://dodd.ohio.gov/providers-and-certifications/billing", type: "guide" }
    ]
  },
  "DOCUMENTATION": {
    reason: "Insufficient Documentation",
    code: "DOC-001",
    severity: "medium",
    correctiveActions: [
      {
        id: "1",
        title: "Implement documentation checklist",
        description: "Create service-specific documentation requirements checklist.",
        priority: "immediate",
        estimatedImpact: "Ensures complete documentation"
      },
      {
        id: "2",
        title: "Train staff on documentation standards",
        description: "Provide training on Medicaid documentation requirements.",
        priority: "short-term",
        estimatedImpact: "Improves documentation quality by 70%"
      }
    ],
    resources: [
      { title: "Documentation Requirements", url: "https://dodd.ohio.gov/providers-and-certifications/billing", type: "policy" }
    ]
  }
};

// Map common denial reasons to codes
const reasonToCode: Record<string, string> = {
  "evv mismatch": "EVV_MISMATCH",
  "evv": "EVV_MISMATCH",
  "electronic visit verification": "EVV_MISMATCH",
  "prior authorization": "PRIOR_AUTH",
  "authorization": "PRIOR_AUTH",
  "auth": "PRIOR_AUTH",
  "no auth": "PRIOR_AUTH",
  "duplicate": "DUPLICATE",
  "already submitted": "DUPLICATE",
  "timely filing": "TIMELY_FILING",
  "late": "TIMELY_FILING",
  "filing limit": "TIMELY_FILING",
  "invalid code": "INVALID_CODE",
  "procedure code": "INVALID_CODE",
  "wrong code": "INVALID_CODE",
  "not eligible": "ELIGIBILITY",
  "eligibility": "ELIGIBILITY",
  "not enrolled": "ELIGIBILITY",
  "units exceeded": "UNIT_LIMIT",
  "over limit": "UNIT_LIMIT",
  "too many units": "UNIT_LIMIT",
  "documentation": "DOCUMENTATION",
  "missing docs": "DOCUMENTATION",
  "incomplete": "DOCUMENTATION"
};

function mapReasonToCode(reason: string): string {
  const lowerReason = reason.toLowerCase();
  for (const [key, code] of Object.entries(reasonToCode)) {
    if (lowerReason.includes(key)) {
      return code;
    }
  }
  return "DOCUMENTATION"; // Default fallback
}

export function DenialPatternAnalyzer() {
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAllPatterns, setShowAllPatterns] = useState(false);

  const deniedClaims = claims.filter(c => c.status === "denied");

  const patterns = useMemo(() => {
    const patternMap = new Map<string, { count: number; amount: number; reasons: string[] }>();

    deniedClaims.forEach(claim => {
      const reason = claim.denialReason || "Unknown";
      const code = mapReasonToCode(reason);
      
      const existing = patternMap.get(code) || { count: 0, amount: 0, reasons: [] };
      existing.count += 1;
      existing.amount += claim.amount;
      if (!existing.reasons.includes(reason)) {
        existing.reasons.push(reason);
      }
      patternMap.set(code, existing);
    });

    const totalDenied = deniedClaims.length;
    const result: DenialPattern[] = [];

    patternMap.forEach((data, code) => {
      const details = denialCodeDetails[code];
      if (details) {
        result.push({
          id: code,
          ...details,
          count: data.count,
          percentage: totalDenied > 0 ? Math.round((data.count / totalDenied) * 100) : 0,
          amount: data.amount,
          trend: data.count > 2 ? "up" : data.count === 1 ? "down" : "stable"
        });
      }
    });

    return result.sort((a, b) => b.count - a.count);
  }, [deniedClaims]);

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsAnalyzing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const totalDeniedAmount = deniedClaims.reduce((sum, c) => sum + c.amount, 0);
  const topPattern = patterns[0];
  const potentialRecovery = topPattern 
    ? Math.round(topPattern.amount * 0.75) // Estimate 75% recovery if corrective actions taken
    : 0;

  const displayedPatterns = showAllPatterns ? patterns : patterns.slice(0, 3);

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileSearch className="w-5 h-5 text-primary" />
              Denial Pattern Analyzer
            </CardTitle>
            <CardDescription>
              Identify trends and get corrective action recommendations
            </CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={runAnalysis}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <BarChart3 className="w-4 h-4 mr-2" />
                Analyze
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
            <p className="text-xs text-muted-foreground">Total Denied</p>
            <p className="text-xl font-bold text-destructive">{deniedClaims.length}</p>
            <p className="text-xs text-muted-foreground">{formatCurrency(totalDeniedAmount)}</p>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
            <p className="text-xs text-muted-foreground">Patterns Found</p>
            <p className="text-xl font-bold text-amber-600">{patterns.length}</p>
            <p className="text-xs text-muted-foreground">Unique denial types</p>
          </div>
          <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <p className="text-xs text-muted-foreground">Potential Recovery</p>
            <p className="text-xl font-bold text-green-600">{formatCurrency(potentialRecovery)}</p>
            <p className="text-xs text-muted-foreground">With corrective actions</p>
          </div>
        </div>

        {patterns.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-600 opacity-50" />
            <p className="font-medium">No denial patterns detected</p>
            <p className="text-sm">Great job! Your claims are being processed successfully.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Top Issue Alert */}
            {topPattern && (
              <div className="p-4 rounded-lg bg-gradient-to-r from-amber-500/10 to-destructive/10 border border-amber-500/30">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-amber-500/20">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-amber-800 dark:text-amber-200">
                      Top Issue: {topPattern.reason}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {topPattern.count} denials ({topPattern.percentage}%) totaling {formatCurrency(topPattern.amount)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Target className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-700 dark:text-green-400">
                        {topPattern.correctiveActions[0]?.estimatedImpact}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pattern Details */}
            <Accordion type="single" collapsible className="space-y-2">
              {displayedPatterns.map((pattern) => (
                <AccordionItem 
                  key={pattern.id} 
                  value={pattern.id}
                  className="border rounded-lg px-4"
                >
                  <AccordionTrigger className="hover:no-underline py-3">
                    <div className="flex items-center gap-3 flex-1">
                      <div className={`p-1.5 rounded-full ${
                        pattern.severity === "high" ? "bg-destructive/10" :
                        pattern.severity === "medium" ? "bg-amber-500/10" :
                        "bg-blue-500/10"
                      }`}>
                        <AlertTriangle className={`w-4 h-4 ${
                          pattern.severity === "high" ? "text-destructive" :
                          pattern.severity === "medium" ? "text-amber-600" :
                          "text-blue-600"
                        }`} />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{pattern.reason}</span>
                          <Badge variant="outline" className="text-xs font-mono">
                            {pattern.code}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                          <span>{pattern.count} denials</span>
                          <span>•</span>
                          <span>{pattern.percentage}%</span>
                          <span>•</span>
                          <span>{formatCurrency(pattern.amount)}</span>
                        </div>
                      </div>
                      <Badge variant={
                        pattern.severity === "high" ? "destructive" :
                        pattern.severity === "medium" ? "secondary" :
                        "outline"
                      }>
                        {pattern.severity}
                      </Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <div className="space-y-4 pt-2">
                      {/* Progress bar for this pattern */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Share of denials</span>
                          <span>{pattern.percentage}%</span>
                        </div>
                        <Progress value={pattern.percentage} className="h-1.5" />
                      </div>

                      {/* Corrective Actions */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <ClipboardList className="w-4 h-4 text-primary" />
                          <span className="text-sm font-medium">Corrective Actions</span>
                        </div>
                        <div className="space-y-2 ml-6">
                          {pattern.correctiveActions.map((action) => (
                            <div 
                              key={action.id}
                              className="p-3 rounded-lg border bg-muted/30"
                            >
                              <div className="flex items-start gap-2">
                                <ChevronRight className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-medium">{action.title}</span>
                                    <Badge variant="outline" className={`text-xs ${
                                      action.priority === "immediate" ? "border-destructive text-destructive" :
                                      action.priority === "short-term" ? "border-amber-500 text-amber-600" :
                                      "border-blue-500 text-blue-600"
                                    }`}>
                                      {action.priority}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {action.description}
                                  </p>
                                  <div className="flex items-center gap-1 mt-2 text-xs text-green-600">
                                    <Target className="w-3 h-3" />
                                    <span>{action.estimatedImpact}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Resources */}
                      {pattern.resources.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Lightbulb className="w-4 h-4 text-primary" />
                            <span className="text-sm font-medium">Resources</span>
                          </div>
                          <div className="flex flex-wrap gap-2 ml-6">
                            {pattern.resources.map((resource, idx) => (
                              <Button
                                key={idx}
                                variant="outline"
                                size="sm"
                                asChild
                                className="h-7 text-xs"
                              >
                                <a href={resource.url} target="_blank" rel="noopener noreferrer">
                                  {resource.title}
                                  <ExternalLink className="w-3 h-3 ml-1" />
                                </a>
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            {patterns.length > 3 && (
              <Button 
                variant="ghost" 
                className="w-full" 
                onClick={() => setShowAllPatterns(!showAllPatterns)}
              >
                {showAllPatterns ? "Show Less" : `Show ${patterns.length - 3} More Patterns`}
              </Button>
            )}
          </div>
        )}

        {/* Summary Actions */}
        {patterns.length > 0 && (
          <div className="p-4 rounded-lg border bg-gradient-to-r from-primary/5 to-transparent">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Recovery Recommendation</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Address the top {Math.min(3, patterns.length)} denial patterns to potentially 
                  recover up to {formatCurrency(potentialRecovery)} in denied claims. 
                  Focus on {topPattern?.correctiveActions[0]?.priority} actions first.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
