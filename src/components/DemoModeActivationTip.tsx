import { Card, CardContent } from "@/components/ui/card";
import { FlaskConical } from "lucide-react";
import { useDemo } from "@/contexts/DemoContext";

interface DemoModeActivationTipProps {
  /** Custom description text. Defaults to generic message. */
  description?: string;
  /** Additional CSS classes for the card */
  className?: string;
}

/**
 * Universal Demo Mode activation tip component.
 * Displays only when Demo Mode is NOT active.
 * Use this on any page that supports Demo Mode to help users discover the feature.
 */
export function DemoModeActivationTip({ 
  description = "sample data and features",
  className = ""
}: DemoModeActivationTipProps) {
  const { isDemoMode } = useDemo();

  // Don't show if demo mode is already active
  if (isDemoMode) return null;

  return (
    <Card className={`bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 ${className}`}>
      <CardContent className="py-4">
        <div className="flex items-center gap-3">
          <FlaskConical className="h-5 w-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Tip:</strong> Click the{" "}
            <FlaskConical className="inline h-4 w-4 text-amber-600" /> flask icon in the header to activate{" "}
            <strong className="text-foreground">Demo Mode</strong> and explore {description}.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
