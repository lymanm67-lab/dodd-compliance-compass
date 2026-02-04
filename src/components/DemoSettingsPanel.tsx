import { useState } from "react";
import { useDemo } from "@/contexts/DemoContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Settings, FlaskConical, RefreshCw, RotateCcw, Sparkles, Lightbulb } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "sonner";
import { clearDemoData, seedDemoData } from "@/lib/demoDataSeeder";
import { cn } from "@/lib/utils";
import { DemoDataExport } from "./DemoDataExport";
import { ClearDataButton } from "./ClearDataButton";
import { DemoScenarios, DemoScenario } from "./DemoScenarios";
import { DemoShareDialog } from "./DemoShareDialog";
import { DemoScenarioComparison } from "./DemoScenarioComparison";
import { DemoAutoEnableSettings } from "./DemoAutoEnable";
import { DemoAnalyticsDashboard } from "./DemoAnalyticsDashboard";
import { DemoPresets } from "./DemoPresets";
import { DemoProgressTracker } from "./DemoProgressTracker";
import { StartQuickTourButton } from "./DemoQuickTour";
import { useDemoScenarioState } from "@/hooks/useDemoScenarioState";
import { resetWelcomeModal } from "./WelcomeModal";
import { resetAllPageTooltips } from "@/hooks/usePageTooltips";

export interface DemoSettings {
  showCommitments: boolean;
  showCalendarEvents: boolean;
  showCertifications: boolean;
  showDocuments: boolean;
  showTraining: boolean;
  showPOCs: boolean;
  showAgencyStartup: boolean;
  showSnapshot: boolean;
  showLogs: boolean;
  showAnalytics: boolean;
  showSitePrep: boolean;
}

const defaultSettings: DemoSettings = {
  showCommitments: true,
  showCalendarEvents: true,
  showCertifications: true,
  showDocuments: true,
  showTraining: true,
  showPOCs: true,
  showAgencyStartup: true,
  showSnapshot: true,
  showLogs: true,
  showAnalytics: true,
  showSitePrep: true,
};

export function useDemoSettings() {
  const [settings, setSettings] = useLocalStorage<DemoSettings>("demoSettings", defaultSettings);
  return { settings, setSettings };
}

// Re-export useDemoScenarioState from hooks for backward compatibility
export { useDemoScenarioState } from "@/hooks/useDemoScenarioState";

export function DemoSettingsPanel() {
  const { isDemoMode, toggleDemoMode, enableDemoMode, refreshDemoData } = useDemo();
  const { settings, setSettings } = useDemoSettings();
  const { scenario, updateScenario, getScenarioName } = useDemoScenarioState();
  const [open, setOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleToggleSetting = (key: keyof DemoSettings) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    toast.success("Demo settings reset to defaults");
  };

  const handleRefreshDemoData = async () => {
    setRefreshing(true);
    try {
      // Clear existing demo data and reseed with fresh dates
      clearDemoData();
      seedDemoData();
      refreshDemoData();
      toast.success("Demo data refreshed with current dates!", {
        description: "Refresh the page to see updated data"
      });
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      toast.error("Failed to refresh demo data");
    } finally {
      setRefreshing(false);
    }
  };

  const settingsItems = [
    { key: "showCommitments" as const, label: "I Will Commitments", description: "Show demo commitments on I Will page" },
    { key: "showCalendarEvents" as const, label: "Calendar Events", description: "Show demo events on Compliance Calendar" },
    { key: "showCertifications" as const, label: "Certifications", description: "Show demo certifications on Certification Tracker" },
    { key: "showDocuments" as const, label: "Documents", description: "Show demo documents in Document Vault" },
    { key: "showTraining" as const, label: "Training Records", description: "Show demo training on Training page" },
    { key: "showPOCs" as const, label: "Plans of Correction", description: "Show demo POCs on POC Helper page" },
    { key: "showAgencyStartup" as const, label: "Agency Startup Progress", description: "Show demo progress on Agency Startup" },
    { key: "showSnapshot" as const, label: "Snapshot Results", description: "Show demo results on Dashboard & Snapshot" },
    { key: "showSitePrep" as const, label: "Site Prep Progress", description: "Show demo checklist progress on Site Prep" },
    { key: "showLogs" as const, label: "Activity Logs", description: "Show demo logs on Activity Log page" },
    { key: "showAnalytics" as const, label: "Analytics Data", description: "Show demo data on Analytics page" },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button 
              size="sm" 
              className="h-6 w-6 p-0 bg-white/20 text-white border border-white/30 hover:bg-white/30"
            >
              <Settings className="h-3 w-3" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">Demo Settings</TooltipContent>
      </Tooltip>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-emerald-500" />
            Demo Mode Settings
          </DialogTitle>
          <DialogDescription>
            Customize which demo data is displayed across the app
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Demo Mode Toggle */}
          <Card className={isDemoMode ? "border-emerald-500 bg-emerald-500/5" : ""}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-medium">Demo Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    {isDemoMode ? "Demo mode is active" : "Enable to view sample data"}
                  </p>
                </div>
                <Switch
                  checked={isDemoMode}
                  onCheckedChange={() => {
                    if (!isDemoMode) {
                      enableDemoMode();
                    } else {
                      toggleDemoMode();
                    }
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Individual Settings */}
          {isDemoMode && (
            <>
              {/* Demo Progress Tracker */}
              <DemoProgressTracker variant="card" className="w-full" />

              {/* Guided Tour - Single entry point */}
              <StartQuickTourButton className="w-full" />

              {/* Share Demo Link */}
              <DemoShareDialog className="w-full" />

              {/* Compare Scenarios */}
              <DemoScenarioComparison className="w-full" />

              {/* Demo Analytics */}
              <DemoAnalyticsDashboard className="w-full" />

              {/* Demo Presets */}
              <DemoPresets 
                className="w-full"
                currentScenario={scenario}
                onApplyPreset={updateScenario}
              />

              {/* Demo Scenarios */}
              <DemoScenarios
                currentScenario={scenario} 
                onSelectScenario={updateScenario} 
              />

              {/* Export Demo Data Button */}
              <DemoDataExport />

              {/* Refresh Demo Data Button */}
              <Button
                onClick={handleRefreshDemoData}
                disabled={refreshing}
                variant="outline"
                className="w-full gap-2"
              >
                <RotateCcw className={cn("h-4 w-4", refreshing && "animate-spin")} />
                {refreshing ? "Refreshing..." : "Refresh All Demo Data"}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Regenerates all demo data with dates relative to today
              </p>

              {/* Reset First-Visit Prompt */}
              <div className="flex justify-center">
                <DemoAutoEnableSettings />
              </div>

              {/* Reset Welcome Modal */}
              <Button
                onClick={() => {
                  resetWelcomeModal();
                  toast.success("Welcome modal reset!", {
                    description: "Refresh the page to see the welcome modal again"
                  });
                }}
                variant="outline"
                className="w-full gap-2"
              >
                <Sparkles className="h-4 w-4" />
                Reset Welcome Modal
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Show the new user welcome modal again on next page load
              </p>

              {/* Reset Page Tooltips */}
              <Button
                onClick={() => {
                  resetAllPageTooltips();
                  toast.success("Page tooltips reset!", {
                    description: "Visit any page to see the tooltips again"
                  });
                }}
                variant="outline"
                className="w-full gap-2"
              >
                <Lightbulb className="h-4 w-4" />
                Reset Page Tooltips
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Show page-specific tips again when visiting pages
              </p>

              {/* Clear All Data Button */}
              <ClearDataButton className="w-full" />
              <p className="text-xs text-muted-foreground text-center">
                Remove all saved progress and start fresh
              </p>

              <div className="flex items-center justify-between pt-2">
                <Label className="text-sm font-medium text-muted-foreground">Data Categories</Label>
                <Button variant="ghost" size="sm" onClick={resetSettings} className="h-8 gap-1 text-xs">
                  <RefreshCw className="h-3 w-3" />
                  Reset Settings
                </Button>
              </div>
              
              <div className="max-h-[200px] overflow-y-auto space-y-3 pr-2">
                {settingsItems.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between py-2 border-b border-border/50 last:border-0"
                  >
                    <div className="space-y-0.5">
                      <Label className="text-sm">{item.label}</Label>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <Switch
                      checked={settings[item.key]}
                      onCheckedChange={() => handleToggleSetting(item.key)}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
