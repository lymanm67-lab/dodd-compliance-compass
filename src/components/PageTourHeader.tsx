import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { InteractiveHighlight } from "@/components/InteractiveHighlight";
import { ConsultationForm } from "@/components/ConsultationForm";
import { getTourConfigForRoute } from "@/config/pageTourTargets";
import { useDemo } from "@/contexts/DemoContext";

interface PageTourHeaderProps {
  /** The route path to get tour config for (e.g., "/calendar") */
  routePath: string;
  /** Optional className for the container */
  className?: string;
  /** Whether to show the consultation button */
  showConsultation?: boolean;
  /** Whether to hide the back button (useful for top-level pages like Command Center) */
  hideBackButton?: boolean;
}

/**
 * A reusable header component that provides:
 * - A back button for navigation (can be hidden with hideBackButton)
 * - The "Show Me How" interactive tour button (if tour config exists for the route)
 * - Optional "Request Consultation" button (aligned with Show Me How)
 */
export function PageTourHeader({ routePath, className = "", showConsultation = false, hideBackButton = false }: PageTourHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDemoMode } = useDemo();
  const tourConfig = getTourConfigForRoute(routePath);

  // In demo mode at root dashboard, use navigate to home instead of back
  const handleBack = () => {
    // Check if we're at a top-level dashboard route in demo mode
    if (isDemoMode && (location.pathname === "/dashboard" || location.pathname === "/command-center")) {
      navigate("/");
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      // Fallback to home if no history
      navigate("/");
    }
  };

  // If no back button and no tour config/consultation, don't render anything
  const hasTourContent = tourConfig || showConsultation;
  if (hideBackButton && !hasTourContent) {
    return null;
  }

  return (
    <div className={`flex items-center justify-between gap-2 sm:gap-3 mb-4 ${className}`}>
      {!hideBackButton ? (
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleBack}
          className="gap-1 sm:gap-1.5 text-xs sm:text-sm px-2 sm:px-3 h-8 sm:h-9"
        >
          <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4" />
          Back
        </Button>
      ) : (
        <div /> 
      )}
      
      {/* Right side: Tour button and optional Consultation button aligned */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {tourConfig && (
          <InteractiveHighlight 
            targets={tourConfig.targets}
            featureName={tourConfig.featureName}
          />
        )}
        {showConsultation && <ConsultationForm />}
      </div>
    </div>
  );
}
