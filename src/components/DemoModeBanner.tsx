import { useState } from "react";
import { useDemo } from "@/contexts/DemoContext";
import { X, Share2, Check, RefreshCw, Map, AlertTriangle, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoSettingsPanel } from "./DemoSettingsPanel";
import { useDemoScenarioState } from "@/hooks/useDemoScenarioState";
import { DemoProgressBadge } from "./DemoProgressBadge";
import { DemoQuickTour } from "./DemoQuickTour";
import { DemoModeTooltip } from "./DemoModeTooltip";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { useTourProgress } from "./TourProgressBar";
import { useNavigate } from "react-router-dom";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function DemoModeBanner() {
  const { isDemoMode, toggleDemoMode, refreshDemoData } = useDemo();
  const { scenario, getScenarioName } = useDemoScenarioState();
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showQuickTour, setShowQuickTour] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const { startTour, isActive: isTourActive } = useTourProgress();
  const navigate = useNavigate();

  if (!isDemoMode) return null;

  const handleShare = async () => {
    const baseUrl = window.location.origin;
    const params = new URLSearchParams();
    params.set("demo", "true");
    if (scenario) {
      params.set("scenario", scenario);
    }
    const shareUrl = `${baseUrl}?${params.toString()}`;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Demo link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy link");
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshDemoData();
    toast.success("Demo data refreshed!");
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleStartTour = () => {
    startTour();
    navigate("/snapshot");
  };

  const handleExitClick = () => {
    setShowExitConfirm(true);
  };

  const handleConfirmExit = () => {
    setShowExitConfirm(false);
    toggleDemoMode();
  };

  return (
    <>
    {/* Full banner - hidden on small/tablet, shown on lg+ */}
    <div className="hidden lg:block bg-emerald-600 text-white px-3 py-1.5">
      <div className="container flex items-center justify-center gap-2 text-sm font-medium">
          <span className="font-semibold text-xs whitespace-nowrap">Demo</span>
          
          {scenario && (
            <Badge variant="outline" className="flex text-[9px] h-4 px-1.5 bg-emerald-700/30 border-emerald-400/40 text-emerald-100">
              {getScenarioName()}
            </Badge>
          )}
          
          <DemoProgressBadge className="bg-emerald-700/30 border-emerald-400/40 text-emerald-100 h-4 text-[9px]" />
          
          <div className="h-3 w-px bg-emerald-400/40 mx-1" />
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" onClick={handleRefresh} disabled={isRefreshing} className="h-6 w-6 p-0 text-white hover:bg-emerald-700">
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">Reload demo data</TooltipContent>
          </Tooltip>

          {!isTourActive && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm" onClick={handleStartTour} className="h-6 w-6 p-0 text-white hover:bg-emerald-700">
                  <Map className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">Start guided tour</TooltipContent>
            </Tooltip>
          )}
          
          <DemoModeTooltip />
          <DemoSettingsPanel />
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" onClick={handleShare} className="h-6 w-6 p-0 text-white hover:bg-emerald-700">
                {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">{copied ? "Copied!" : "Share demo link"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" onClick={handleExitClick} className="h-6 w-6 p-0 text-white hover:bg-emerald-700">
                <X className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">Exit demo mode</TooltipContent>
          </Tooltip>
        </div>
      </div>

    {/* Compact icon pill - shown on mobile/tablet, hidden on lg+ */}
    <div className="lg:hidden flex justify-center py-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={handleExitClick}
            className="inline-flex items-center gap-1 bg-emerald-600 text-white rounded-full px-2 py-0.5 text-[10px] font-semibold hover:bg-emerald-700 transition-colors"
          >
            <FlaskConical className="h-3 w-3" />
            <span>Demo</span>
            <X className="h-2.5 w-2.5 ml-0.5 opacity-70" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">Demo Mode Active — tap to exit</TooltipContent>
      </Tooltip>
    </div>
      
      {showQuickTour && (
        <DemoQuickTour 
          onComplete={() => setShowQuickTour(false)}
          onClose={() => setShowQuickTour(false)}
        />
      )}

      {/* Exit Demo Confirmation Dialog */}
      <AlertDialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Exit Demo Mode?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                Exiting demo mode will remove all sample data from the application.
              </p>
              <p className="font-medium text-foreground">
                ✓ Your personally entered data will be preserved.
              </p>
              <p className="text-muted-foreground text-sm">
                You can re-enable demo mode anytime from the header toggle.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay in Demo</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmExit}>
              Exit Demo Mode
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
