import { useState } from "react";
import { useDemo } from "@/contexts/DemoContext";
import { FlaskConical, X, Share2, Check, RefreshCw, Map, AlertTriangle, Presentation, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoSettingsPanel } from "./DemoSettingsPanel";
import { DemoDataCustomizer } from "./DemoDataCustomizer";
import { useDemoScenarioState } from "@/hooks/useDemoScenarioState";
import { DemoProgressBadge } from "./DemoProgressBadge";
import { DemoQuickTour } from "./DemoQuickTour";
import { DemoModeTooltip } from "./DemoModeTooltip";
import { DemoPresenterOverlay } from "./DemoPresenterOverlay";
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
  const { isDemoMode, toggleDemoMode, refreshDemoData, clearDemoDataState } = useDemo();
  const { scenario, getScenarioName } = useDemoScenarioState();
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showQuickTour, setShowQuickTour] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showPresenter, setShowPresenter] = useState(false);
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

  const handleClearData = () => {
    setShowClearConfirm(true);
  };

  const handleConfirmClear = () => {
    setShowClearConfirm(false);
    clearDemoDataState();
    toast.success("Demo data cleared! Pages now show empty state.");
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
      <div className="bg-emerald-600 text-white px-2 sm:px-3 py-1 sm:py-1.5">
        <div className="container flex items-center justify-center gap-1 sm:gap-2 text-sm font-medium flex-wrap">
          <FlaskConical className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
          <span className="font-semibold text-[9px] sm:text-xs">Demo Mode Active</span>
          {scenario && (
            <Badge variant="outline" className="text-[8px] sm:text-[9px] h-4 px-1 sm:px-1.5 bg-emerald-700/30 border-emerald-400/40 text-emerald-100">
              {getScenarioName()}
            </Badge>
          )}
          <DemoProgressBadge className="bg-emerald-700/30 border-emerald-400/40 text-emerald-100 h-4 text-[8px] sm:text-[9px]" />
          
          <div className="h-3 w-px bg-emerald-400/40 hidden sm:block" />
          
          <div className="h-3 w-px bg-emerald-400/40 mx-0.5 sm:mx-1 hidden sm:block" />
          
          {/* Refresh */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="h-5 sm:h-7 px-1 sm:px-2 text-white hover:bg-emerald-700 gap-0.5 sm:gap-1"
              >
                <RefreshCw className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="text-[9px] sm:text-xs hidden sm:inline">Reload</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">Reload demo data</TooltipContent>
          </Tooltip>

          {/* Clear Data - Always visible */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearData}
                className="h-5 sm:h-7 px-1 sm:px-2 text-white hover:bg-emerald-700 gap-0.5 sm:gap-1"
              >
                <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                <span className="text-[9px] sm:text-xs hidden sm:inline">Clear</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">Clear demo data</TooltipContent>
          </Tooltip>

          {/* Presenter Mode */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPresenter(true)}
                className="h-5 w-5 sm:h-7 sm:w-7 p-0 text-white hover:bg-emerald-700"
              >
                <Presentation className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">Open presentation mode</TooltipContent>
          </Tooltip>

          {/* Tour */}
          {!isTourActive && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleStartTour}
                  className="h-5 w-5 sm:h-7 sm:w-7 p-0 text-white hover:bg-emerald-700"
                >
                  <Map className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">Start guided tour</TooltipContent>
            </Tooltip>
          )}
          
          {/* What am I seeing? tooltip */}
          <DemoModeTooltip />

          {/* Data Customizer */}
          <DemoDataCustomizer />
          
          {/* Settings */}
          <DemoSettingsPanel />
          
          {/* Share */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className="h-5 w-5 sm:h-7 sm:w-7 p-0 text-white hover:bg-emerald-700"
              >
                {copied ? <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <Share2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">{copied ? "Copied!" : "Share demo link"}</TooltipContent>
          </Tooltip>

          <div className="h-3 w-px bg-emerald-400/40 mx-0.5 sm:mx-1" />

          {/* Exit */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleExitClick}
                className="h-5 w-5 sm:h-7 sm:w-7 p-0 text-white hover:bg-emerald-700"
              >
                <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">Exit demo mode</TooltipContent>
          </Tooltip>
        </div>
      </div>
      
      {showQuickTour && (
        <DemoQuickTour 
          onComplete={() => setShowQuickTour(false)}
          onClose={() => setShowQuickTour(false)}
        />
      )}

      {/* Clear Data Confirmation Dialog */}
      <AlertDialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-amber-500" />
              Clear Demo Data?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                This will temporarily hide all sample data, showing empty states across the application.
              </p>
              <p className="font-medium text-foreground">
                ✓ Click "Reload" to restore demo data anytime.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmClear}>
              Clear Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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

      {/* Presenter Mode Overlay */}
      <DemoPresenterOverlay 
        isOpen={showPresenter} 
        onClose={() => setShowPresenter(false)} 
      />
    </>
  );
}
