import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Database, 
  Trash2, 
  Loader2, 
  FileText,
  ChevronDown,
  RefreshCw
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { useIncidentDemoData, DEMO_INCIDENTS } from "@/hooks/useIncidentDemoData";

export function IncidentDemoBanner() {
  const { 
    isLoading, 
    isDemoActive, 
    activeScenario,
    loadDemoData, 
    clearDemoData,
    switchScenario,
    getActiveScenarioDetails,
  } = useIncidentDemoData();

  const activeDetails = getActiveScenarioDetails();

  const getCategoryBadgeColor = (category: string) => {
    const criticalCategories = ["death", "abuse", "neglect", "exploitation", "sexual_abuse", "missing_person"];
    return criticalCategories.includes(category) 
      ? "bg-destructive/20 text-destructive" 
      : "bg-amber-500/20 text-amber-700";
  };

  return (
    <div className={`rounded-lg border p-4 ${isDemoActive ? "bg-emerald-500/10 border-emerald-500/30" : "bg-muted/50 border-border"}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {isDemoActive ? (
            <Database className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-medium">
                {isDemoActive ? "Demo Mode Active" : "Try Demo Mode"}
              </h3>
              {isDemoActive && (
                <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-700">
                  Sample Data Loaded
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {isDemoActive 
                ? "Explore MUI reporting with realistic sample scenarios."
                : "Load sample incidents to practice the reporting workflow."}
            </p>
            {isDemoActive && activeDetails && (
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs">
                  <FileText className="h-3 w-3 mr-1" />
                  {activeDetails.title}
                </Badge>
                <Badge className={`text-xs ${getCategoryBadgeColor(activeDetails.category)}`}>
                  {activeDetails.category.replace(/_/g, " ")}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {activeDetails.completedSteps.length} of 6 steps pre-filled
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 flex-shrink-0">
          {isDemoActive ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1">
                    <RefreshCw className="h-4 w-4" />
                    Switch Scenario
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel>Demo Scenarios</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {DEMO_INCIDENTS.map((incident) => (
                    <DropdownMenuItem
                      key={incident.id}
                      onClick={() => switchScenario(incident.id)}
                      className={activeScenario === incident.id ? "bg-accent" : ""}
                    >
                      <div className="flex flex-col">
                        <span className="font-medium text-sm">{incident.title}</span>
                        <span className="text-xs text-muted-foreground capitalize">
                          {incident.category.replace(/_/g, " ")}
                        </span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant="outline"
                size="sm"
                onClick={clearDemoData}
                disabled={isLoading}
                className="text-destructive hover:text-destructive"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Clear Demo
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="default"
                  size="sm"
                  disabled={isLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 gap-1"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Database className="h-4 w-4 mr-1" />
                  )}
                  Load Demo
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Choose a Scenario</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {DEMO_INCIDENTS.map((incident) => (
                  <DropdownMenuItem
                    key={incident.id}
                    onClick={() => loadDemoData(incident.id)}
                  >
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">{incident.title}</span>
                      <span className="text-xs text-muted-foreground capitalize">
                        {incident.category.replace(/_/g, " ")} • {incident.completedSteps.length} steps done
                      </span>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
}
