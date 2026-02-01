import { FlaskConical, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/contexts/DemoContext";

export function AnalyticsDemoBanner() {
  const { isDemoMode, disableDemoMode, enableDemoMode } = useDemo();

  if (isDemoMode) {
    return (
      <div className="mb-4 p-3 rounded-lg bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-emerald-500" />
          <div>
            <span className="font-medium text-emerald-700 dark:text-emerald-300">Demo Mode Active</span>
            <p className="text-xs text-muted-foreground">
              Exploring with sample data. Your real data is safe.
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={disableDemoMode}
          className="text-emerald-600 hover:text-emerald-700"
        >
          <X className="h-4 w-4 mr-1" />
          Exit Demo
        </Button>
      </div>
    );
  }

  return (
    <div className="mb-4 p-3 rounded-lg bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-indigo-500" />
        <div>
          <span className="font-medium text-indigo-700 dark:text-indigo-300">Try Demo Mode</span>
          <p className="text-xs text-muted-foreground">
            Load sample data to explore all analytics features
          </p>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={enableDemoMode}
        className="border-indigo-500/30 text-indigo-600 hover:bg-indigo-500/10"
      >
        <FlaskConical className="h-4 w-4 mr-1" />
        Load Demo Data
      </Button>
    </div>
  );
}
