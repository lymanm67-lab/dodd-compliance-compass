import { useState, useEffect } from "react";
import { FlaskConical, Sparkles, X, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useDemo } from "@/contexts/DemoContext";

export interface DemoScenarioData {
  id: string;
  name: string;
  providerType: string;
  county: string;
  phase: string;
  description: string;
  completedItems: string[];
  inProgressItems: string[];
}

export const DEMO_SCENARIOS: DemoScenarioData[] = [
  {
    id: "new-group-home-franklin",
    name: "New Group Home in Franklin County",
    providerType: "group-home",
    county: "Franklin",
    phase: "pre-launch",
    description: "Just starting the certification process, BCI checks in progress",
    completedItems: ["provider-agreement", "liability-insurance"],
    inProgressItems: ["bci-fbi-checks", "policies-manual"]
  },
  {
    id: "nemt-cuyahoga-day30",
    name: "NEMT Startup in Cuyahoga County",
    providerType: "nemt",
    county: "Cuyahoga",
    phase: "day-1-30",
    description: "First month of operations, setting up vehicles and drivers",
    completedItems: ["provider-agreement", "liability-insurance", "bci-fbi-checks", "policies-manual", "mco-contracts"],
    inProgressItems: ["transportation-docs", "intake-assessment", "staff-orientation"]
  },
  {
    id: "agency-provider-hamilton",
    name: "Agency Provider in Hamilton County",
    providerType: "agency",
    county: "Hamilton",
    phase: "ongoing",
    description: "Established agency managing daily documentation",
    completedItems: ["provider-agreement", "liability-insurance", "bci-fbi-checks", "policies-manual", "mco-contracts", "evv-setup", "intake-assessment", "service-plan"],
    inProgressItems: ["daily-notes", "billing-docs", "training-records"]
  },
  {
    id: "icf-lucas-audit",
    name: "ICF/IID in Lucas County (Audit Prep)",
    providerType: "icf",
    county: "Lucas",
    phase: "audit-ready",
    description: "Preparing for upcoming DODD survey",
    completedItems: ["provider-agreement", "liability-insurance", "bci-fbi-checks", "policies-manual", "site-certification", "personnel-files", "individual-files"],
    inProgressItems: ["compliance-checklist", "mock-audit", "quick-reference"]
  },
  {
    id: "shared-living-montgomery",
    name: "Shared Living Provider in Montgomery",
    providerType: "shared-living",
    county: "Montgomery",
    phase: "pre-launch",
    description: "Individual provider preparing home for certification",
    completedItems: ["liability-insurance"],
    inProgressItems: ["provider-agreement", "bci-fbi-checks", "evv-setup"]
  }
];

interface PlaybookDemoBannerProps {
  onScenarioChange: (scenario: DemoScenarioData | null) => void;
  selectedScenario: DemoScenarioData | null;
}

export function PlaybookDemoBanner({ onScenarioChange, selectedScenario }: PlaybookDemoBannerProps) {
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const [localScenario, setLocalScenario] = useState<string>(selectedScenario?.id || "");

  useEffect(() => {
    if (selectedScenario) {
      setLocalScenario(selectedScenario.id);
    }
  }, [selectedScenario]);

  const handleScenarioSelect = (scenarioId: string) => {
    setLocalScenario(scenarioId);
    const scenario = DEMO_SCENARIOS.find(s => s.id === scenarioId) || null;
    onScenarioChange(scenario);
    if (scenario && !isDemoMode) {
      enableDemoMode();
    }
  };

  const handleLoadDemo = () => {
    enableDemoMode();
    if (!localScenario) {
      const defaultScenario = DEMO_SCENARIOS[0];
      setLocalScenario(defaultScenario.id);
      onScenarioChange(defaultScenario);
    }
  };

  const handleClearDemo = () => {
    disableDemoMode();
    setLocalScenario("");
    onScenarioChange(null);
  };

  if (isDemoMode && selectedScenario) {
    return (
      <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/20">
              <FlaskConical className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">Demo Mode Active</span>
                <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-700">
                  {selectedScenario.name}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {selectedScenario.description} • {selectedScenario.county} County
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 flex-wrap">
            <Select value={localScenario} onValueChange={handleScenarioSelect}>
              <SelectTrigger className="w-[240px] bg-background">
                <SelectValue placeholder="Switch scenario" />
              </SelectTrigger>
              <SelectContent>
                {DEMO_SCENARIOS.map((scenario) => (
                  <SelectItem key={scenario.id} value={scenario.id}>
                    {scenario.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const scenario = DEMO_SCENARIOS.find(s => s.id === localScenario);
                if (scenario) onScenarioChange({ ...scenario });
              }}
              className="border-emerald-500/30 text-emerald-600"
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Reset
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearDemo}
              className="text-red-600 hover:text-red-700 hover:bg-red-500/10"
            >
              <X className="h-4 w-4 mr-1" />
              Exit Demo
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/20">
            <Sparkles className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">Try Demo Mode</span>
            <p className="text-sm text-muted-foreground">
              Load a sample agency scenario to explore the Paperwork Playbook
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={localScenario} onValueChange={handleScenarioSelect}>
            <SelectTrigger className="w-[240px] bg-background">
              <SelectValue placeholder="Select a scenario..." />
            </SelectTrigger>
            <SelectContent>
              {DEMO_SCENARIOS.map((scenario) => (
                <SelectItem key={scenario.id} value={scenario.id}>
                  {scenario.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button
            onClick={handleLoadDemo}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Play className="h-4 w-4 mr-1" />
            Load Demo
          </Button>
        </div>
      </div>
    </div>
  );
}
