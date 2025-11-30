import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import { DemoScenario } from "@/components/DemoScenarios";
import { InteractiveDemoOnboarding } from "./InteractiveDemoOnboarding";

export function DemoUrlHandler() {
  const [searchParams] = useSearchParams();
  const { isDemoMode, enableDemoMode } = useDemo();
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const demoParam = searchParams.get("demo");
    const scenarioParam = searchParams.get("scenario") as DemoScenario;
    const tourParam = searchParams.get("tour");

    if (demoParam === "true" || demoParam === "1") {
      // Enable demo mode
      if (!isDemoMode) {
        enableDemoMode();
      }

      // Set scenario if provided
      if (scenarioParam && ["new-agency", "established-agency", "pre-survey"].includes(scenarioParam)) {
        const currentScenario = localStorage.getItem("demo-scenario");
        if (currentScenario !== JSON.stringify(scenarioParam)) {
          localStorage.setItem("demo-scenario", JSON.stringify(scenarioParam));
        }
      }

      // Start interactive tour if requested
      if (tourParam === "true" || tourParam === "1") {
        const hasCompleted = localStorage.getItem("demo-onboarding-complete");
        const hasSkipped = localStorage.getItem("demo-onboarding-skipped");
        if (!hasCompleted && !hasSkipped) {
          setShowOnboarding(true);
        }
      }
    }
  }, [searchParams, isDemoMode, enableDemoMode]);

  if (showOnboarding) {
    return (
      <InteractiveDemoOnboarding
        onComplete={() => setShowOnboarding(false)}
      />
    );
  }

  return null;
}
