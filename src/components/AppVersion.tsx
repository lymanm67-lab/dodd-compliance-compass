import { Badge } from "@/components/ui/badge";
import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// App version - update this when releasing new versions
export const APP_VERSION = "1.5.4";
export const BUILD_DATE = "2026-02-04";

interface AppVersionProps {
  variant?: "badge" | "text" | "tooltip";
  showBuildDate?: boolean;
  className?: string;
}

export function AppVersion({ 
  variant = "text", 
  showBuildDate = false,
  className = "" 
}: AppVersionProps) {
  const versionText = `v${APP_VERSION}`;
  const fullText = showBuildDate ? `${versionText} (${BUILD_DATE})` : versionText;

  if (variant === "badge") {
    return (
      <Badge variant="outline" className={`text-xs ${className}`}>
        {fullText}
      </Badge>
    );
  }

  if (variant === "tooltip") {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={`text-xs text-muted-foreground cursor-help flex items-center gap-1 ${className}`}>
              <Info className="h-3 w-3" />
              {versionText}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p>Version {APP_VERSION}</p>
            <p className="text-xs text-muted-foreground">Built on {BUILD_DATE}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <span className={`text-xs text-muted-foreground ${className}`}>
      {fullText}
    </span>
  );
}
