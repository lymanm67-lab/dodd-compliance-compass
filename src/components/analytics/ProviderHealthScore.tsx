import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Activity, Shield, Users, FileCheck, TrendingUp, TrendingDown,
  AlertTriangle, CheckCircle2, Clock, Calendar, ArrowRight,
  Zap, Target, Award, FlaskConical
} from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { supabase } from "@/integrations/supabase/client";

interface HealthScoreCategory {
  name: string;
  score: number;
  maxScore: number;
  icon: React.ElementType;
  color: string;
  items: { label: string; status: "good" | "warning" | "critical"; detail: string }[];
}

interface HealthScoreData {
  overall_score: number;
  compliance_score: number;
  training_score: number;
  documentation_score: number;
  billing_score: number;
  staffing_score: number;
  computed_at: string;
  trend: "up" | "down" | "stable";
  percentile: number;
}

export function ProviderHealthScore() {
  const { user } = useAuth();
  const { hasFeatureAccess, tier } = useSubscription();
  const { isDemoMode } = useDemo();
  const hasAccess = isDemoMode || hasFeatureAccess("provider_health_score") || ["growth", "professional", "agency", "enterprise"].includes(tier);
  
  // Simulated health score data (would come from DB in production)
  const [healthData, setHealthData] = useState<HealthScoreData>({
    overall_score: 78,
    compliance_score: 85,
    training_score: 72,
    documentation_score: 80,
    billing_score: 75,
    staffing_score: 78,
    computed_at: new Date().toISOString(),
    trend: "up",
    percentile: 72,
  });

  const categories: HealthScoreCategory[] = [
    {
      name: "Compliance",
      score: healthData.compliance_score,
      maxScore: 100,
      icon: Shield,
      color: "text-blue-600",
      items: [
        { label: "Incident reports filed on time", status: "good", detail: "100% within 24 hours" },
        { label: "Background checks current", status: "good", detail: "All staff verified" },
        { label: "Policy acknowledgments", status: "warning", detail: "2 staff pending" },
        { label: "Rights restriction reviews", status: "good", detail: "Last reviewed 12 days ago" },
      ],
    },
    {
      name: "Training",
      score: healthData.training_score,
      maxScore: 100,
      icon: Award,
      color: "text-purple-600",
      items: [
        { label: "CPR/First Aid certifications", status: "warning", detail: "3 expiring in 30 days" },
        { label: "Medication administration", status: "good", detail: "All current" },
        { label: "Annual refresher training", status: "critical", detail: "5 overdue" },
        { label: "New hire orientation", status: "good", detail: "Completed within 72 hrs" },
      ],
    },
    {
      name: "Documentation",
      score: healthData.documentation_score,
      maxScore: 100,
      icon: FileCheck,
      color: "text-green-600",
      items: [
        { label: "ISP updates", status: "good", detail: "All current" },
        { label: "Progress notes", status: "good", detail: "Avg 1.2 days to complete" },
        { label: "Signature capture", status: "warning", detail: "92% capture rate" },
        { label: "Goal tracking", status: "good", detail: "Monthly reviews on schedule" },
      ],
    },
    {
      name: "Billing",
      score: healthData.billing_score,
      maxScore: 100,
      icon: Zap,
      color: "text-amber-600",
      items: [
        { label: "Claim submission rate", status: "good", detail: "98% submitted within 7 days" },
        { label: "Denial rate", status: "warning", detail: "8% (industry avg: 5%)" },
        { label: "EVV compliance", status: "good", detail: "99.2% verified visits" },
        { label: "Authorization matching", status: "good", detail: "All services authorized" },
      ],
    },
    {
      name: "Staffing",
      score: healthData.staffing_score,
      maxScore: 100,
      icon: Users,
      color: "text-cyan-600",
      items: [
        { label: "Staff-to-client ratio", status: "good", detail: "Within guidelines" },
        { label: "Overtime hours", status: "warning", detail: "12% above target" },
        { label: "Shift coverage", status: "good", detail: "98% coverage rate" },
        { label: "Turnover rate", status: "critical", detail: "42% (target: <25%)" },
      ],
    },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-green-600 bg-green-500";
    if (score >= 70) return "text-amber-600 bg-amber-500";
    return "text-red-600 bg-red-500";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return "Excellent";
    if (score >= 80) return "Good";
    if (score >= 70) return "Fair";
    if (score >= 60) return "Needs Attention";
    return "Critical";
  };

  const getStatusIcon = (status: "good" | "warning" | "critical") => {
    switch (status) {
      case "good": return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "warning": return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case "critical": return <AlertTriangle className="h-4 w-4 text-red-500" />;
    }
  };

  if (!hasAccess) {
    return (
      <InPageUpgradeCTA
        requiredTier="growth"
        featureName="Provider Health Score"
        featureDescription="Get weekly compliance pulse checks, identify risks early, and see how you rank against Ohio providers."
        variant="card"
      />
    );
  }

  return (
    <Card className="border-green-500/20 bg-gradient-to-br from-green-500/5 to-emerald-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Activity className="h-5 w-5 text-green-600" />
          Provider Health Score
          <Badge variant="secondary" className="ml-2">Weekly Pulse</Badge>
        </CardTitle>
        <CardDescription>
          Real-time compliance health monitoring across all operational areas
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Overall Score Hero */}
        <div className="text-center mb-6 p-6 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border">
          <div className="relative inline-flex items-center justify-center">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-muted"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${(healthData.overall_score / 100) * 352} 352`}
                className={getScoreColor(healthData.overall_score).split(" ")[1]}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-bold ${getScoreColor(healthData.overall_score).split(" ")[0]}`}>
                {healthData.overall_score}
              </span>
              <span className="text-xs text-muted-foreground">/ 100</span>
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-center gap-4">
            <Badge className={healthData.overall_score >= 80 ? "bg-green-500" : healthData.overall_score >= 60 ? "bg-amber-500" : "bg-red-500"}>
              {getScoreLabel(healthData.overall_score)}
            </Badge>
            <div className="flex items-center gap-1 text-sm">
              {healthData.trend === "up" ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : healthData.trend === "down" ? (
                <TrendingDown className="h-4 w-4 text-red-500" />
              ) : (
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-muted-foreground">
                {healthData.trend === "up" ? "+3 from last week" : healthData.trend === "down" ? "-2 from last week" : "Stable"}
              </span>
            </div>
          </div>
          
          <p className="mt-2 text-sm text-muted-foreground">
            Top <span className="font-semibold text-primary">{100 - healthData.percentile}%</span> of Ohio providers
          </p>
        </div>

        {/* Category Breakdown */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="overview">Score Breakdown</TabsTrigger>
            <TabsTrigger value="details">Action Items</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-3">
            {categories.map((category) => (
              <div key={category.name} className="border rounded-lg p-4 bg-card">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <category.icon className={`h-5 w-5 ${category.color}`} />
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <span className={`text-lg font-bold ${getScoreColor(category.score).split(" ")[0]}`}>
                    {category.score}
                  </span>
                </div>
                <Progress 
                  value={category.score} 
                  className="h-2"
                />
                <div className="mt-2 flex gap-2">
                  {category.items.filter(i => i.status !== "good").length > 0 && (
                    <Badge variant="outline" className="text-xs">
                      {category.items.filter(i => i.status !== "good").length} items need attention
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="details" className="space-y-3">
            {categories.map((category) => (
              <div key={category.name} className="border rounded-lg p-4 bg-card">
                <div className="flex items-center gap-2 mb-3">
                  <category.icon className={`h-5 w-5 ${category.color}`} />
                  <span className="font-medium">{category.name}</span>
                </div>
                <div className="space-y-2">
                  {category.items.map((item, idx) => (
                    <div 
                      key={idx} 
                      className={`flex items-center justify-between p-2 rounded text-sm ${
                        item.status === "critical" ? "bg-red-500/10" :
                        item.status === "warning" ? "bg-amber-500/10" :
                        "bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {getStatusIcon(item.status)}
                        <span>{item.label}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{item.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>

        {/* Last Updated */}
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Last computed: {new Date(healthData.computed_at).toLocaleDateString()}
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Next update: Weekly on Monday
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
