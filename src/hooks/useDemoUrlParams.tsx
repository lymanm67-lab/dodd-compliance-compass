import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import { DemoScenario } from "@/components/DemoScenarios";

export function useDemoUrlParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isDemoMode, enableDemoMode } = useDemo();

  // Read URL params on mount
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
        localStorage.setItem("demo-scenario", JSON.stringify(scenarioParam));
      }
    }
  }, [searchParams, isDemoMode, enableDemoMode]);

  // Generate shareable URL
  const generateShareUrl = (scenario?: DemoScenario): string => {
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    params.set("demo", "true");
    if (scenario) {
      params.set("scenario", scenario);
    }
    return `${baseUrl}?${params.toString()}`;
  };

  // Update URL with demo params
  const updateUrlParams = (enabled: boolean, scenario?: DemoScenario) => {
    if (enabled) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("demo", "true");
      if (scenario) {
        newParams.set("scenario", scenario);
      } else {
        newParams.delete("scenario");
      }
      setSearchParams(newParams, { replace: true });
    } else {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("demo");
      newParams.delete("scenario");
      setSearchParams(newParams, { replace: true });
    }
  };

  return {
    generateShareUrl,
    updateUrlParams,
    currentScenario: searchParams.get("scenario") as DemoScenario,
  };
}
