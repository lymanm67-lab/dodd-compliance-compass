import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Rocket, 
  TrendingUp, 
  AlertTriangle, 
  Shield, 
  Check,
  ChevronDown,
  RefreshCw,
  Flame
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export type DemoScenario = "new-agency" | "established-agency" | "struggling-agency" | "pre-survey" | "renewal" | "crisis" | null;

interface ScenarioOption {
  id: DemoScenario;
  name: string;
  shortName: string;
  description: string;
  icon: React.ReactNode;
  colorClass: string;
}

const scenarios: ScenarioOption[] = [
  {
    id: "new-agency",
    name: "New Agency",
    shortName: "New",
    description: "Just starting DODD certification",
    icon: <Rocket className="h-4 w-4" />,
    colorClass: "text-blue-600"
  },
  {
    id: "established-agency",
    name: "High-Performing",
    shortName: "Established",
    description: "92% compliance, well-organized",
    icon: <TrendingUp className="h-4 w-4" />,
    colorClass: "text-emerald-600"
  },
  {
    id: "struggling-agency",
    name: "Needs Improvement",
    shortName: "Struggling",
    description: "Facing compliance challenges",
    icon: <AlertTriangle className="h-4 w-4" />,
    colorClass: "text-red-600"
  },
  {
    id: "pre-survey",
    name: "Pre-Survey Mode",
    shortName: "Pre-Survey",
    description: "Survey in 2 weeks",
    icon: <Shield className="h-4 w-4" />,
    colorClass: "text-amber-600"
  },
  {
    id: "renewal",
    name: "Renewal Period",
    shortName: "Renewal",
    description: "Annual certification renewal",
    icon: <RefreshCw className="h-4 w-4" />,
    colorClass: "text-cyan-600"
  },
  {
    id: "crisis",
    name: "Crisis Response",
    shortName: "Crisis",
    description: "Active compliance crisis",
    icon: <Flame className="h-4 w-4" />,
    colorClass: "text-rose-600"
  }
];

interface DemoScenarioSelectorProps {
  currentScenario: DemoScenario;
  onSelectScenario: (scenario: DemoScenario) => void;
  compact?: boolean;
  className?: string;
}

export function DemoScenarioSelector({ 
  currentScenario, 
  onSelectScenario,
  compact = false,
  className 
}: DemoScenarioSelectorProps) {
  const [isLoading, setIsLoading] = useState(false);
  
  const currentOption = scenarios.find(s => s.id === currentScenario);

  const handleSelect = (scenario: DemoScenario) => {
    if (scenario === currentScenario) return;
    
    setIsLoading(true);
    onSelectScenario(scenario);
    
    const selected = scenarios.find(s => s.id === scenario);
    toast.success(`Switched to ${selected?.name || "Default"} scenario`, {
      description: "Refreshing demo data..."
    });
    
    setTimeout(() => {
      window.location.reload();
    }, 1200);
  };

  const handleReset = () => {
    if (!currentScenario) return;
    handleSelect(null);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size={compact ? "sm" : "default"}
          className={cn(
            "gap-2",
            currentOption && currentOption.colorClass,
            className
          )}
          disabled={isLoading}
        >
          {isLoading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : currentOption ? (
            currentOption.icon
          ) : (
            <Shield className="h-4 w-4" />
          )}
          {compact ? (
            <span>{currentOption?.shortName || "Scenario"}</span>
          ) : (
            <span>{currentOption?.name || "Select Scenario"}</span>
          )}
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Demo Scenarios
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {scenarios.map((scenario) => (
          <DropdownMenuItem
            key={scenario.id}
            onClick={() => handleSelect(scenario.id)}
            className="flex items-start gap-3 py-2 cursor-pointer"
          >
            <div className={cn("mt-0.5", scenario.colorClass)}>
              {scenario.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{scenario.name}</span>
                {currentScenario === scenario.id && (
                  <Check className="h-3 w-3 text-primary" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">{scenario.description}</p>
            </div>
          </DropdownMenuItem>
        ))}
        
        {currentScenario && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={handleReset}
              className="text-muted-foreground cursor-pointer"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset to Default
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Compact badge version for inline use
export function DemoScenarioBadge({ scenario }: { scenario: DemoScenario }) {
  if (!scenario) return null;
  
  const option = scenarios.find(s => s.id === scenario);
  if (!option) return null;

  return (
    <Badge variant="outline" className={cn("gap-1 text-xs", option.colorClass)}>
      {option.icon}
      {option.shortName}
    </Badge>
  );
}
