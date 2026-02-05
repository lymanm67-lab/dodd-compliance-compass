import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FlaskConical } from "lucide-react";
import { ConsultationForm } from "@/components/ConsultationForm";
import { useDemo } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";

interface PageTourHeaderProps {
  /** The route path to get tour config for (e.g., "/calendar") */
  routePath: string;
  /** Optional className for the container */
  className?: string;
  /** Whether to show the consultation button */
  showConsultation?: boolean;
  /** Whether to hide the back button (useful for top-level pages like Command Center) */
  hideBackButton?: boolean;
  /** Whether to show demo toggle button */
  showDemoToggle?: boolean;
}

/**
 * A reusable header component that provides:
 * - A back button for navigation (can be hidden with hideBackButton)
 * - Demo Mode toggle button (FlaskConical icon)
 * - Optional "Request Consultation" button
 */
export function PageTourHeader({ 
  routePath, 
  className = "", 
  showConsultation = false, 
  hideBackButton = false,
  showDemoToggle = true 
}: PageTourHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();

  // In demo mode at root dashboard, use navigate to home instead of back
  const handleBack = () => {
    // Check if we're at a top-level dashboard route in demo mode
    if (isDemoMode && (location.pathname === "/dashboard" || location.pathname === "/command-center")) {
      navigate("/");
    } else if (window.history.length > 2) {
      // history.length > 2 means there's a real previous page (1 = initial load, 2 = current)
      navigate(-1);
    } else {
      // Fallback to command center if no meaningful history
      navigate("/command-center");
    }
  };

  const handleDemoToggle = () => {
    if (isDemoMode) {
      disableDemoMode();
    } else {
      enableDemoMode();
    }
  };

  // If no back button and no content, don't render anything
  const hasContent = showDemoToggle || showConsultation;
  if (hideBackButton && !hasContent) {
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
      
      {/* Right side: Demo toggle and optional Consultation button */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {showDemoToggle && (
          <Button
            variant={isDemoMode ? "default" : "outline"}
            size="sm"
            onClick={handleDemoToggle}
            className={cn(
              "gap-1 sm:gap-1.5 text-xs sm:text-sm px-2 sm:px-3 h-8 sm:h-9",
              isDemoMode && "bg-emerald-600 hover:bg-emerald-700"
            )}
          >
            <FlaskConical className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="sm:hidden">Demo</span>
            <span className="hidden sm:inline">{isDemoMode ? "Exit Demo" : "Load Demo"}</span>
          </Button>
        )}
        {showConsultation && <ConsultationForm />}
      </div>
    </div>
  );
}
