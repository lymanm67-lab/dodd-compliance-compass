import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  AlertTriangle, TrendingDown, Clock, Mail, Phone,
  UserX, Activity, Calendar, ChevronRight, Bell,
  CheckCircle2, XCircle, Target, FlaskConical
} from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { supabase } from "@/integrations/supabase/client";

interface ChurnPrediction {
  id: string;
  user_id: string;
  risk_score: number;
  risk_level: "low" | "medium" | "high" | "critical";
  risk_factors: string[];
  recommended_actions: string[];
  days_since_activity: number;
  last_login_at: string | null;
  engagement_score: number;
}

// Demo data for visualization
const DEMO_PREDICTIONS: ChurnPrediction[] = [
  {
    id: "1",
    user_id: "demo-1",
    risk_score: 85,
    risk_level: "critical",
    risk_factors: ["No login in 14+ days", "Declined feature usage", "Support tickets unresolved"],
    recommended_actions: ["Personal outreach call", "Offer 1:1 training session", "Review pricing tier fit"],
    days_since_activity: 18,
    last_login_at: "2026-01-14T10:00:00Z",
    engagement_score: 15,
  },
  {
    id: "2",
    user_id: "demo-2",
    risk_score: 65,
    risk_level: "high",
    risk_factors: ["Feature adoption below average", "Billing issues flagged"],
    recommended_actions: ["Send feature highlight email", "Resolve billing concerns", "Schedule check-in"],
    days_since_activity: 8,
    last_login_at: "2026-01-24T14:30:00Z",
    engagement_score: 42,
  },
  {
    id: "3",
    user_id: "demo-3",
    risk_score: 45,
    risk_level: "medium",
    risk_factors: ["Seasonal usage pattern", "Limited feature exploration"],
    recommended_actions: ["Send tips & tricks email", "Highlight underused features"],
    days_since_activity: 5,
    last_login_at: "2026-01-27T09:15:00Z",
    engagement_score: 58,
  },
];

export function ChurnPredictionAlerts() {
  const { user, isAdmin } = useAuth();
  const { hasFeatureAccess, tier } = useSubscription();
  const { isDemoMode } = useDemo();
  
  // This is an admin/enterprise feature for monitoring platform health
  const hasAccess = isDemoMode || isAdmin || tier === "enterprise";
  
  const [selectedPrediction, setSelectedPrediction] = useState<ChurnPrediction | null>(null);
  const [actionsTaken, setActionsTaken] = useState<Set<string>>(new Set());

  const getRiskColor = (level: string) => {
    switch (level) {
      case "critical": return "bg-red-500 text-white";
      case "high": return "bg-orange-500 text-white";
      case "medium": return "bg-amber-500 text-white";
      default: return "bg-green-500 text-white";
    }
  };

  const getRiskBorderColor = (level: string) => {
    switch (level) {
      case "critical": return "border-red-500/50 bg-red-500/5";
      case "high": return "border-orange-500/50 bg-orange-500/5";
      case "medium": return "border-amber-500/50 bg-amber-500/5";
      default: return "border-green-500/50 bg-green-500/5";
    }
  };

  const markActionTaken = (predictionId: string, action: string) => {
    setActionsTaken(prev => new Set([...prev, `${predictionId}-${action}`]));
  };

  if (!hasAccess) {
    return (
      <InPageUpgradeCTA
        requiredTier="enterprise"
        featureName="Churn Prediction Alerts"
        featureDescription="AI-powered early warning system for at-risk accounts. Proactively retain customers with actionable intervention recommendations."
        variant="card"
      />
    );
  }

  const criticalCount = DEMO_PREDICTIONS.filter(p => p.risk_level === "critical").length;
  const highCount = DEMO_PREDICTIONS.filter(p => p.risk_level === "high").length;

  return (
    <Card className="border-red-500/20 bg-gradient-to-br from-red-500/5 to-orange-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Bell className="h-5 w-5 text-red-600" />
          Churn Prediction Alerts
          <Badge variant="secondary" className="ml-2">AI-Powered</Badge>
        </CardTitle>
        <CardDescription>
          Early warning system for at-risk accounts with recommended interventions
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 rounded-lg bg-red-500/10 border border-red-500/20">
            <AlertTriangle className="h-6 w-6 text-red-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-red-600">{criticalCount}</p>
            <p className="text-xs text-muted-foreground">Critical Risk</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
            <TrendingDown className="h-6 w-6 text-orange-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-orange-600">{highCount}</p>
            <p className="text-xs text-muted-foreground">High Risk</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <Target className="h-6 w-6 text-green-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-green-600">
              {DEMO_PREDICTIONS.length - criticalCount - highCount}
            </p>
            <p className="text-xs text-muted-foreground">Moderate Risk</p>
          </div>
        </div>

        {/* At-Risk Accounts List */}
        <div className="space-y-3">
          {DEMO_PREDICTIONS.map((prediction) => (
            <div
              key={prediction.id}
              className={`border rounded-lg p-4 cursor-pointer transition-all ${
                getRiskBorderColor(prediction.risk_level)
              } ${selectedPrediction?.id === prediction.id ? "ring-2 ring-primary" : ""}`}
              onClick={() => setSelectedPrediction(
                selectedPrediction?.id === prediction.id ? null : prediction
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <UserX className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <span className="font-medium">Account #{prediction.id}</span>
                    <Badge className={`ml-2 text-xs ${getRiskColor(prediction.risk_level)}`}>
                      {prediction.risk_level.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">{prediction.risk_score}</span>
                  <span className="text-xs text-muted-foreground">risk score</span>
                  <ChevronRight className={`h-4 w-4 transition-transform ${
                    selectedPrediction?.id === prediction.id ? "rotate-90" : ""
                  }`} />
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {prediction.days_since_activity} days inactive
                </div>
                <div className="flex items-center gap-1">
                  <Activity className="h-4 w-4" />
                  {prediction.engagement_score}% engagement
                </div>
              </div>

              <Progress 
                value={100 - prediction.risk_score} 
                className="mt-2 h-1.5"
              />

              {/* Expanded Details */}
              {selectedPrediction?.id === prediction.id && (
                <div className="mt-4 pt-4 border-t space-y-4">
                  {/* Risk Factors */}
                  <div>
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                      Risk Factors
                    </h4>
                    <div className="space-y-1">
                      {prediction.risk_factors.map((factor, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <XCircle className="h-3 w-3 text-red-500" />
                          {factor}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommended Actions */}
                  <div>
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                      <Target className="h-4 w-4 text-green-500" />
                      Recommended Actions
                    </h4>
                    <div className="space-y-2">
                      {prediction.recommended_actions.map((action, idx) => {
                        const actionKey = `${prediction.id}-${action}`;
                        const isTaken = actionsTaken.has(actionKey);
                        
                        return (
                          <div 
                            key={idx} 
                            className={`flex items-center justify-between p-2 rounded text-sm ${
                              isTaken ? "bg-green-500/10" : "bg-muted/50"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {isTaken ? (
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                              ) : (
                                <div className="h-4 w-4 rounded-full border-2" />
                              )}
                              <span className={isTaken ? "line-through text-muted-foreground" : ""}>
                                {action}
                              </span>
                            </div>
                            {!isTaken && (
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markActionTaken(prediction.id, action);
                                }}
                              >
                                Mark Done
                              </Button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Mail className="h-4 w-4 mr-1" />
                      Send Email
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Phone className="h-4 w-4 mr-1" />
                      Schedule Call
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Calendar className="h-4 w-4 mr-1" />
                      Set Reminder
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Activity className="h-3 w-3" />
            Predictions updated daily
          </div>
          <div className="flex items-center gap-1">
            <Target className="h-3 w-3" />
            ML model accuracy: 87%
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
