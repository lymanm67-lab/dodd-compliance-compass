import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import { DemoScenario } from "@/components/DemoScenarios";

export function DemoUrlHandler() {
  const [searchParams] = useSearchParams();
  const { isDemoMode, enableDemoMode } = useDemo();

  useEffect(() => {
    const demoParam = searchParams.get("demo");
    const scenarioParam = searchParams.get("scenario") as DemoScenario;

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
    }
  }, [searchParams, isDemoMode, enableDemoMode]);

  return null;
}