import { useDemo } from "@/contexts/DemoContext";
import { FlaskConical, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DemoModeBanner() {
  const { isDemoMode, toggleDemoMode } = useDemo();

  if (!isDemoMode) return null;

  return (
    <div className="bg-amber-500 text-amber-950 px-4 py-2">
      <div className="container flex items-center justify-center gap-3 text-sm font-medium">
        <FlaskConical className="h-4 w-4 flex-shrink-0" />
        <span>
          <strong>Demo Mode Active</strong> — Viewing sample data for screenshots
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleDemoMode}
          className="h-6 px-2 text-amber-950 hover:bg-amber-600 hover:text-white ml-2"
        >
          <X className="h-3 w-3 mr-1" />
          Exit Demo
        </Button>
      </div>
    </div>
  );
}
