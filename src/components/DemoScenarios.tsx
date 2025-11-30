import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Building2, Rocket, Shield, Check, AlertTriangle, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export type DemoScenario = "new-agency" | "established-agency" | "struggling-agency" | "pre-survey" | null;

interface DemoScenarioOption {
  id: DemoScenario;
  name: string;
  description: string;
  icon: React.ReactNode;
  features: string[];
  color: string;
  situation: string;
}

const scenarios: DemoScenarioOption[] = [
  {
    id: "new-agency",
    name: "New Agency",
    description: "Just starting out with DODD certification process",
    icon: <Rocket className="h-5 w-5" />,
    features: [
      "Early-stage startup progress",
      "Basic training requirements",
      "Initial policy development",
      "Pre-certification timeline"
    ],
    color: "text-blue-600 bg-blue-50 border-blue-200",
    situation: "Starting fresh with lots of runway to prepare"
  },
  {
    id: "established-agency",
    name: "High-Performing Agency",
    description: "Mature agency with excellent compliance record",
    icon: <TrendingUp className="h-5 w-5" />,
    features: [
      "92% compliance rate",
      "Staff fully trained",
      "All certifications current",
      "Proactive monitoring"
    ],
    color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    situation: "Well-established with strong compliance culture"
  },
  {
    id: "struggling-agency",
    name: "Struggling Agency",
    description: "Agency facing compliance challenges",
    icon: <AlertTriangle className="h-5 w-5" />,
    features: [
      "Multiple expired trainings",
      "Outstanding citations",
      "Staff turnover issues",
      "Needs immediate action"
    ],
    color: "text-red-600 bg-red-50 border-red-200",
    situation: "Facing compliance gaps that need urgent attention"
  },
  {
    id: "pre-survey",
    name: "Pre-Survey Mode",
    description: "Preparing for upcoming DODD site review",
    icon: <Shield className="h-5 w-5" />,
    features: [
      "Site visit countdown active",
      "Urgent preparation tasks",
      "Expiring certifications",
      "Mock survey readiness"
    ],
    color: "text-amber-600 bg-amber-50 border-amber-200",
    situation: "Survey in 2 weeks - crunch time for preparation"
  }
];

// Scenario-specific data configurations
export const scenarioConfigs = {
  "new-agency": {
    siteVisitDays: 90, // 3 months away
    sitePrepCompletionRate: 0.25, // 25% complete
    trainingCompletionRate: 0.40, // 40% complete
    agencyStartupProgress: 0.45, // 45% through startup
    snapshotResults: {
      "org-structure": "yellow",
      "compliance-docs": "red",
      "staff-accountability": "yellow",
      "leadership-practices": "red",
      "quality-excellence": "red",
    },
    reportScores: {
      sitePrepScore: 35,
      trainingScore: 45,
      documentationScore: 30,
      staffingScore: 50,
    },
    complianceRate: 35,
    urgentItems: 8,
    warningItems: 12,
  },
  "established-agency": {
    siteVisitDays: 180, // 6 months away
    sitePrepCompletionRate: 0.85, // 85% complete
    trainingCompletionRate: 0.92, // 92% complete
    agencyStartupProgress: 1.0, // Complete
    snapshotResults: {
      "org-structure": "green",
      "compliance-docs": "green",
      "staff-accountability": "green",
      "leadership-practices": "yellow",
      "quality-excellence": "green",
    },
    reportScores: {
      sitePrepScore: 88,
      trainingScore: 92,
      documentationScore: 85,
      staffingScore: 90,
    },
    complianceRate: 92,
    urgentItems: 0,
    warningItems: 2,
  },
  "struggling-agency": {
    siteVisitDays: 45, // 45 days away
    sitePrepCompletionRate: 0.35, // 35% complete
    trainingCompletionRate: 0.48, // 48% complete
    agencyStartupProgress: 1.0, // Complete (existing agency)
    snapshotResults: {
      "org-structure": "yellow",
      "compliance-docs": "red",
      "staff-accountability": "red",
      "leadership-practices": "yellow",
      "quality-excellence": "red",
    },
    reportScores: {
      sitePrepScore: 42,
      trainingScore: 48,
      documentationScore: 35,
      staffingScore: 55,
    },
    complianceRate: 48,
    urgentItems: 15,
    warningItems: 8,
  },
  "pre-survey": {
    siteVisitDays: 14, // 2 weeks away
    sitePrepCompletionRate: 0.70, // 70% complete
    trainingCompletionRate: 0.75, // 75% complete
    agencyStartupProgress: 1.0, // Complete
    snapshotResults: {
      "org-structure": "green",
      "compliance-docs": "yellow",
      "staff-accountability": "green",
      "leadership-practices": "yellow",
      "quality-excellence": "red",
    },
    reportScores: {
      sitePrepScore: 72,
      trainingScore: 78,
      documentationScore: 68,
      staffingScore: 82,
    },
    complianceRate: 75,
    urgentItems: 5,
    warningItems: 7,
  }
};

interface DemoScenariosProps {
  currentScenario: DemoScenario;
  onSelectScenario: (scenario: DemoScenario) => void;
}

export function DemoScenarios({ currentScenario, onSelectScenario }: DemoScenariosProps) {
  const handleSelectScenario = (scenario: DemoScenario) => {
    onSelectScenario(scenario);
    const selected = scenarios.find(s => s.id === scenario);
    toast.success(`Switched to ${selected?.name || "Default"} scenario`, {
      description: "Demo data has been updated. Refresh to see all changes."
    });
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">Demo Scenarios</p>
        {currentScenario && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => handleSelectScenario(null)}
          >
            Reset to Default
          </Button>
        )}
      </div>
      
      <div className="grid gap-3">
        {scenarios.map((scenario) => (
          <Card
            key={scenario.id}
            className={cn(
              "cursor-pointer transition-all hover:shadow-md",
              currentScenario === scenario.id 
                ? "ring-2 ring-primary border-primary" 
                : "hover:border-primary/50"
            )}
            onClick={() => handleSelectScenario(scenario.id)}
          >
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <div className={cn("p-2 rounded-lg", scenario.color)}>
                  {scenario.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-sm">{scenario.name}</h4>
                    {currentScenario === scenario.id && (
                      <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                        <Check className="h-3 w-3 mr-1" />
                        Active
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{scenario.description}</p>
                  <p className="text-[10px] text-muted-foreground/70 mt-1 italic">{scenario.situation}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {scenario.features.slice(0, 2).map((feature, idx) => (
                      <Badge key={idx} variant="secondary" className="text-[10px] px-1.5 py-0">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Hook to get current scenario config
export function useDemoScenario() {
  const [scenario] = useState<DemoScenario>(() => {
    const stored = localStorage.getItem("demo-scenario");
    return (stored as DemoScenario) || null;
  });

  const config = scenario ? scenarioConfigs[scenario] : null;
  
  return { scenario, config };
}
