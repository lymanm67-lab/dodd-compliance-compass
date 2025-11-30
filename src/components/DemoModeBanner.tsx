import { useState } from "react";
import { useDemo } from "@/contexts/DemoContext";
import { FlaskConical, X, Share2, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoSettingsPanel } from "./DemoSettingsPanel";
import { useDemoScenarioState } from "./DemoSettingsPanel";
import { DemoProgressBadge } from "./DemoProgressBadge";
import { toast } from "sonner";

export function DemoModeBanner() {
  const { isDemoMode, toggleDemoMode } = useDemo();
  const { scenario } = useDemoScenarioState();
  const [copied, setCopied] = useState(false);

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

  return (
    <div className="bg-amber-500 text-amber-950 px-4 py-2">
      <div className="container flex items-center justify-center gap-3 text-sm font-medium flex-wrap">
        <FlaskConical className="h-4 w-4 flex-shrink-0" />
        <span>
          <strong>Demo Mode Active</strong> — Viewing sample data
        </span>
        <DemoProgressBadge className="bg-amber-600/20 border-amber-700/30" />
        <DemoSettingsPanel />
        <Button
          variant="ghost"
          size="sm"
          onClick={handleShare}
          className="h-6 px-2 text-amber-950 hover:bg-amber-600 hover:text-white gap-1"
        >
          {copied ? <Check className="h-3 w-3" /> : <Share2 className="h-3 w-3" />}
          {copied ? "Copied!" : "Share"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleDemoMode}
          className="h-6 px-2 text-amber-950 hover:bg-amber-600 hover:text-white"
        >
          <X className="h-3 w-3 mr-1" />
          Exit
        </Button>
      </div>
    </div>
  );
}
