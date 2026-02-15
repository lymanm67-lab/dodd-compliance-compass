import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Shield, Clock, Zap, Star, ArrowRight, TrendingUp, AlertTriangle, Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDigitalLaborDigests } from "@/hooks/useDigitalLaborDigests";
import { useDigitalLaborTasks } from "@/hooks/useDigitalLaborTasks";
import { Progress } from "@/components/ui/progress";

const setupSteps = [
  "Workflow mapping & role card",
  "Golden library build & template alignment",
  "Provider onboarding intake form",
  "Integration to Compass modules",
  "Guardrails & permissions setup",
  "Test suite & go-live checklist",
];

const ongoingItems = [
  "Monitoring & optimization",
  "New templates added monthly",
  "Quarterly rules refresh & scenario testing",
  "Monthly performance report",
];

const guaranteeText =
  "If the Audit Readiness Specialist does not produce the weekly Risk Digest and Missing Evidence List consistently for 30 days after go-live, we keep working at no cost until it does.";

function getScoreColor(score: number) {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-yellow-600";
  if (score >= 40) return "text-orange-600";
  return "text-red-600";
}

export function DigitalLaborPricing() {
  const { latestDigest } = useDigitalLaborDigests();
  const { tasks } = useDigitalLaborTasks();

  const readyScore = latestDigest?.ready_score ?? 0;
  const openTasks = tasks.filter(t => t.status === "open" || t.status === "in_progress" || t.status === "escalated");
  const resolvedTasks = tasks.filter(t => t.status === "resolved");
  const totalScans = latestDigest ? 1 : 0; // simplified

  return (
    <div className="space-y-6">
      {/* Hero with live metrics */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="py-8">
          <div className="text-center mb-6">
            <Badge variant="outline" className="mb-4 text-primary border-primary/30">
              Done-For-You Setup
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight mb-2">
              Audit Readiness Specialist Setup
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Your AI Audit Readiness Specialist — deployed, configured, and optimized for your agency.
              Catch gaps before reviews. Save 10+ hours per week.
            </p>
          </div>

          {/* Live agency stats */}
          {latestDigest && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              <div className="text-center p-3 rounded-lg bg-background/80 border">
                <div className={cn("text-2xl font-bold", getScoreColor(readyScore))}>{readyScore}%</div>
                <p className="text-xs text-muted-foreground mt-1">Your Ready Score</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-background/80 border">
                <div className="text-2xl font-bold text-orange-600">{openTasks.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Open Gaps</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-background/80 border">
                <div className="text-2xl font-bold text-green-600">{resolvedTasks.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Resolved</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-background/80 border">
                <div className="text-2xl font-bold text-primary">{tasks.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Total Findings</p>
              </div>
            </div>
          )}

          {!latestDigest && (
            <div className="text-center p-4 rounded-lg bg-background/60 border max-w-md mx-auto">
              <Bot className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                Run your first scan on the Overview tab to see your agency's live compliance metrics here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Value proposition for this agency */}
      {openTasks.length > 0 && (
        <Card className="border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/20">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-orange-700 dark:text-orange-400">
                  Your agency has {openTasks.length} open compliance gap{openTasks.length !== 1 ? "s" : ""}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  The Audit Readiness Specialist catches these automatically every week and drafts fixes before your next review.
                  Each unresolved gap is a potential citation risk.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Setup */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              One-Time Setup
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {setupSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Ongoing */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Ongoing Monthly
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {ongoingItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* What You Get */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Star className="h-4 w-4 text-primary" />
            Weekly Deliverables
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: "Compliance Risk Digest", desc: "Top issues, due dates, owners — every week" },
              { title: "Missing Evidence List", desc: "By rule area and by client or program" },
              { title: "Draft Fixes", desc: "Templates, notes, corrective language, staff reminders" },
              { title: "Ready for Review Score", desc: "Simple, honest readiness rating per module" },
            ].map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg border bg-card">
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Success Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Success Scoreboard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { metric: "Required Items Present", target: "95%+" },
              { metric: "Gaps Closed Before Deadline", target: "90%+" },
              { metric: "Days Since Unresolved High Risk", target: "< 7" },
              { metric: "Admin Time Saved", target: "10+ hrs/wk" },
            ].map((item, idx) => (
              <div key={idx} className="text-center p-3 rounded-lg border">
                <p className="text-lg font-bold text-primary">{item.target}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.metric}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Guarantee */}
      <Card className="border-green-300 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20">
        <CardContent className="py-6">
          <div className="flex items-start gap-3">
            <Shield className="h-6 w-6 text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-green-700 dark:text-green-400 mb-1">Our Guarantee</p>
              <p className="text-sm leading-relaxed">{guaranteeText}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <Card>
        <CardContent className="py-6 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Included with Professional, Agency, and Enterprise plans.
          </p>
          <Button size="lg" className="gap-2">
            Get Started <ArrowRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
