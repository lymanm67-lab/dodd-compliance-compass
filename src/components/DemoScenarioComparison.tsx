import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Columns3, 
  Rocket, 
  Building2, 
  Shield, 
  Calendar,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DemoScenario, scenarioConfigs } from "./DemoScenarios";
import { useDemoScenarioState } from "./DemoSettingsPanel";
import { toast } from "sonner";

interface ScenarioData {
  id: DemoScenario;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

const scenarios: ScenarioData[] = [
  {
    id: "new-agency",
    name: "New Agency",
    description: "Starting DODD certification",
    icon: <Rocket className="h-5 w-5" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    id: "established-agency",
    name: "Established Agency",
    description: "Mature operations",
    icon: <Building2 className="h-5 w-5" />,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    id: "pre-survey",
    name: "Pre-Survey Mode",
    description: "Site review in 2 weeks",
    icon: <Shield className="h-5 w-5" />,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
];

const getStatusIcon = (status: string) => {
  switch (status) {
    case "green":
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case "yellow":
      return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    case "red":
      return <XCircle className="h-4 w-4 text-red-500" />;
    default:
      return null;
  }
};

interface DemoScenarioComparisonProps {
  className?: string;
}

export function DemoScenarioComparison({ className }: DemoScenarioComparisonProps) {
  const { scenario: currentScenario, updateScenario } = useDemoScenarioState();
  const [open, setOpen] = useState(false);

  const handleSelectScenario = (scenarioId: DemoScenario) => {
    updateScenario(scenarioId);
    setOpen(false);
    toast.success(`Switched to ${scenarios.find(s => s.id === scenarioId)?.name}`, {
      description: "Refreshing to apply changes..."
    });
    setTimeout(() => window.location.reload(), 1500);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={cn("gap-2", className)}>
          <Columns3 className="h-4 w-4" />
          Compare Scenarios
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Demo Scenario Comparison
          </DialogTitle>
          <DialogDescription>
            Compare different demo scenarios to see how the platform adapts to various agency situations
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4">
          {scenarios.map((scenario) => {
            const config = scenarioConfigs[scenario.id!];
            const isActive = currentScenario === scenario.id;

            return (
              <Card 
                key={scenario.id}
                className={cn(
                  "cursor-pointer transition-all hover:shadow-lg",
                  isActive && "ring-2 ring-primary border-primary"
                )}
                onClick={() => handleSelectScenario(scenario.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className={cn("p-2 rounded-lg", scenario.bgColor, scenario.color)}>
                      {scenario.icon}
                    </div>
                    {isActive && (
                      <Badge variant="default" className="text-xs">Active</Badge>
                    )}
                  </div>
                  <CardTitle className="text-base mt-2">{scenario.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">{scenario.description}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Site Visit Countdown */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Site Visit
                      </span>
                      <span className="font-medium">
                        {config.siteVisitDays} days
                      </span>
                    </div>
                    <Progress 
                      value={Math.max(0, 100 - (config.siteVisitDays / 365) * 100)} 
                      className="h-1.5" 
                    />
                  </div>

                  {/* Completion Metrics */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Site Prep</span>
                      <span className="font-medium">{Math.round(config.sitePrepCompletionRate * 100)}%</span>
                    </div>
                    <Progress value={config.sitePrepCompletionRate * 100} className="h-1.5" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Training</span>
                      <span className="font-medium">{Math.round(config.trainingCompletionRate * 100)}%</span>
                    </div>
                    <Progress value={config.trainingCompletionRate * 100} className="h-1.5" />
                  </div>

                  {/* Snapshot Results Preview */}
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground mb-2">Snapshot Status</p>
                    <div className="grid grid-cols-5 gap-1">
                      {Object.entries(config.snapshotResults).map(([key, status]) => (
                        <div 
                          key={key} 
                          className="flex items-center justify-center"
                          title={key.replace(/-/g, ' ')}
                        >
                          {getStatusIcon(status)}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Report Scores */}
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground mb-2">Report Scores</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Site Prep</span>
                        <span className="font-medium">{config.reportScores.sitePrepScore}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Training</span>
                        <span className="font-medium">{config.reportScores.trainingScore}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Docs</span>
                        <span className="font-medium">{config.reportScores.documentationScore}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Staffing</span>
                        <span className="font-medium">{config.reportScores.staffingScore}</span>
                      </div>
                    </div>
                  </div>

                  {/* Select Button */}
                  <Button 
                    variant={isActive ? "secondary" : "default"}
                    size="sm"
                    className="w-full mt-2"
                    disabled={isActive}
                  >
                    {isActive ? "Currently Active" : "Select Scenario"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground border-t pt-4">
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-green-500" />
            <span>On Track</span>
          </div>
          <div className="flex items-center gap-1">
            <AlertTriangle className="h-3 w-3 text-amber-500" />
            <span>Needs Attention</span>
          </div>
          <div className="flex items-center gap-1">
            <XCircle className="h-3 w-3 text-red-500" />
            <span>Action Required</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
