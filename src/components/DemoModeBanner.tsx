import { useState } from "react";
import { useDemo } from "@/contexts/DemoContext";
import { FlaskConical, X, Share2, Check, RefreshCw, Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoSettingsPanel } from "./DemoSettingsPanel";
import { DemoDataCustomizer } from "./DemoDataCustomizer";
import { useDemoScenarioState } from "@/hooks/useDemoScenarioState";
import { DemoProgressBadge } from "./DemoProgressBadge";
import { DemoQuickTour } from "./DemoQuickTour";
import { DemoModeTooltip } from "./DemoModeTooltip";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { useTourProgress } from "./TourProgressBar";
import { useNavigate } from "react-router-dom";

export function DemoModeBanner() {
  const { isDemoMode, toggleDemoMode, refreshDemoData } = useDemo();
  const { scenario, getScenarioName } = useDemoScenarioState();
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showQuickTour, setShowQuickTour] = useState(false);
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

  return (
    <>
      <div className="bg-emerald-600 text-white px-4 py-2">
        <div className="container flex items-center justify-center gap-3 text-sm font-medium flex-wrap">
          <FlaskConical className="h-4 w-4 flex-shrink-0" />
          <span className="flex items-center gap-2">
            <strong>Demo Mode</strong>
            {scenario && (
              <Badge variant="outline" className="text-[10px] bg-emerald-700/30 border-emerald-400/40 text-emerald-100">
                {getScenarioName()}
              </Badge>
            )}
          </span>
          <DemoProgressBadge className="bg-emerald-700/30 border-emerald-400/40 text-emerald-100" />
          
          {/* Refresh Demo Data */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-6 px-2 text-white hover:bg-emerald-700 gap-1"
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          {/* Start/Continue Tour */}
          {!isTourActive && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleStartTour}
              className="h-6 px-2 text-white hover:bg-emerald-700 gap-1"
            >
              <Map className="h-3 w-3" />
              Tour
            </Button>
          )}
          
          {/* What am I seeing? tooltip */}
          <DemoModeTooltip />

          <DemoDataCustomizer />
          <DemoSettingsPanel />
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="h-6 px-2 text-white hover:bg-emerald-700 gap-1"
          >
            {copied ? <Check className="h-3 w-3" /> : <Share2 className="h-3 w-3" />}
            {copied ? "Copied!" : "Share"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleDemoMode}
            className="h-6 px-2 text-white hover:bg-emerald-700"
          >
            <X className="h-3 w-3 mr-1" />
            Exit
          </Button>
        </div>
      </div>
      {showQuickTour && (
        <DemoQuickTour 
          onComplete={() => setShowQuickTour(false)}
          onClose={() => setShowQuickTour(false)}
        />
      )}
    </>
  );
}
