import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { InteractiveHighlight } from "@/components/InteractiveHighlight";
import { getTourConfigForRoute } from "@/config/pageTourTargets";

interface PageTourHeaderProps {
  /** The route path to get tour config for (e.g., "/calendar") */
  routePath: string;
  /** Optional className for the container */
  className?: string;
}

/**
 * A reusable header component that provides:
 * - A back button for navigation
 * - The "Show Me How" interactive tour button (if tour config exists for the route)
 */
export function PageTourHeader({ routePath, className = "" }: PageTourHeaderProps) {
  const navigate = useNavigate();
  const tourConfig = getTourConfigForRoute(routePath);

  return (
    <div className={`flex items-center justify-between gap-3 mb-4 ${className}`}>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => navigate(-1)}
        className="gap-1.5"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>
      
      {tourConfig && (
        <InteractiveHighlight 
          targets={tourConfig.targets}
          featureName={tourConfig.featureName}
        />
      )}
    </div>
  );
}
