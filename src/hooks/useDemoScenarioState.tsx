import { useState, useEffect, useMemo } from "react";
import { DemoScenario, scenarioConfigs } from "@/components/DemoScenarios";

// Scenario-specific calendar events
export const scenarioCalendarEvents = {
  "new-agency": [
    { id: "new-1", title: "DODD Pre-Certification Meeting", description: "Initial meeting with certification specialist", event_type: "review", event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "new-2", title: "Policy Manual Review Deadline", description: "Complete all required policies before submission", event_type: "deadline", event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "new-3", title: "New Hire Orientation", description: "DSP orientation for first 3 hires", event_type: "certification", event_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "new-4", title: "Fire Marshal Inspection", description: "Required inspection for residential location", event_type: "review", event_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "new-5", title: "Business Insurance Renewal", description: "Annual policy renewal due", event_type: "deadline", event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "new-6", title: "NPI Application Follow-up", description: "Check status of NPI application", event_type: "other", event_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
  ],
  "established-agency": [
    { id: "est-1", title: "Annual Accreditation Review", description: "Scheduled accreditation review - all documentation ready", event_type: "review", event_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "est-2", title: "Quarterly Board Meeting", description: "Present compliance metrics and strategic plan", event_type: "other", event_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "est-3", title: "Staff Appreciation Event", description: "Annual recognition ceremony", event_type: "other", event_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "est-4", title: "Advanced Training Series", description: "Leadership development for senior staff", event_type: "certification", event_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "est-5", title: "Community Partnership Meeting", description: "Quarterly SSA coordination meeting", event_type: "review", event_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "est-6", title: "Policy Update Review", description: "Annual policy refresh - minor updates needed", event_type: "deadline", event_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
  ],
  "struggling-agency": [
    { id: "str-1", title: "⚠️ Corrective Action Deadline", description: "POC submission due for documentation findings", event_type: "deadline", event_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "str-2", title: "⚠️ Expired Training - James W.", description: "URGENT: First Aid/CPR expired 5 days ago", event_type: "certification", event_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "str-3", title: "Follow-up Survey Scheduled", description: "DODD follow-up to verify corrections", event_type: "review", event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "str-4", title: "Staff Meeting - Compliance Training", description: "Mandatory meeting on documentation requirements", event_type: "certification", event_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "str-5", title: "County Board Progress Review", description: "Review corrective action progress with SSA", event_type: "review", event_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "str-6", title: "⚠️ Background Check Expiring", description: "Robert Taylor - BCI renewal needed", event_type: "certification", event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "str-7", title: "Emergency Documentation Audit", description: "Internal audit before follow-up survey", event_type: "review", event_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "str-8", title: "Consultant Visit", description: "Compliance consultant on-site review", event_type: "other", event_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
  ],
  "pre-survey": [
    { id: "pre-1", title: "🔴 DODD Site Survey", description: "Annual compliance survey - 2 weeks away!", event_type: "review", event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "pre-2", title: "Mock Survey - Day 1", description: "Practice survey with consultant", event_type: "review", event_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "pre-3", title: "Mock Survey - Day 2", description: "Staff interviews and documentation review", event_type: "review", event_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "pre-4", title: "Documentation Final Review", description: "Complete review of all ISPs and progress notes", event_type: "deadline", event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "pre-5", title: "Fire Drill - All Locations", description: "Final pre-survey drill with documentation", event_type: "drill", event_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "pre-6", title: "Staff Meeting - Survey Prep", description: "Review survey process and staff responsibilities", event_type: "other", event_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "pre-7", title: "Emergency Drill - Tornado", description: "Severe weather drill documentation", event_type: "drill", event_date: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "pre-8", title: "Medication Count Verification", description: "Full medication inventory and count", event_type: "deadline", event_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "pre-9", title: "Rights Training Refresh", description: "Quick review for all staff on rights", event_type: "certification", event_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "pre-10", title: "Site Walkthrough", description: "Final physical inspection of all locations", event_type: "review", event_date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
  ],
  "renewal": [
    { id: "ren-1", title: "Annual Policy Review Deadline", description: "All policies must be reviewed and updated", event_type: "deadline", event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "ren-2", title: "Staff Annual Training Renewals", description: "Bulk training renewal due for 8 staff members", event_type: "certification", event_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "ren-3", title: "Vehicle Inspection Renewal", description: "All agency vehicles need annual inspection", event_type: "deadline", event_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "ren-4", title: "Fire Extinguisher Inspection", description: "Annual inspection and tagging required", event_type: "review", event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "ren-5", title: "Insurance Policy Renewal", description: "Liability and workers comp renewal", event_type: "deadline", event_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "ren-6", title: "Background Check Renewals", description: "5-year BCI/FBI renewals for 3 staff", event_type: "certification", event_date: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
  ],
  "crisis": [
    { id: "cri-1", title: "🚨 POC Response Due", description: "IMMEDIATE: Corrective action response required", event_type: "deadline", event_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "cri-2", title: "🚨 Emergency Staff Meeting", description: "All hands meeting re: citation response", event_type: "other", event_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "cri-3", title: "🚨 Follow-up Inspection", description: "DODD follow-up verification visit", event_type: "review", event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "cri-4", title: "Daily Progress Check-in", description: "Internal POC progress verification", event_type: "review", event_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "cri-5", title: "Board of Directors Briefing", description: "Emergency board update on citation status", event_type: "other", event_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "cri-6", title: "Staff Retraining - Documentation", description: "Mandatory documentation training", event_type: "certification", event_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
    { id: "cri-7", title: "County Board Call", description: "Progress update with SSA supervisor", event_type: "review", event_date: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "upcoming" },
  ],
};

// Scenario-specific snapshot results
export const scenarioSnapshotResults = {
  "new-agency": {
    "org-structure": "yellow",
    "compliance-docs": "red",
    "staff-accountability": "yellow",
    "leadership-practices": "red",
    "quality-excellence": "red",
  },
  "established-agency": {
    "org-structure": "green",
    "compliance-docs": "green",
    "staff-accountability": "green",
    "leadership-practices": "yellow",
    "quality-excellence": "green",
  },
  "struggling-agency": {
    "org-structure": "yellow",
    "compliance-docs": "red",
    "staff-accountability": "red",
    "leadership-practices": "yellow",
    "quality-excellence": "red",
  },
  "pre-survey": {
    "org-structure": "green",
    "compliance-docs": "yellow",
    "staff-accountability": "green",
    "leadership-practices": "yellow",
    "quality-excellence": "red",
  },
  "renewal": {
    "org-structure": "green",
    "compliance-docs": "yellow",
    "staff-accountability": "yellow",
    "leadership-practices": "green",
    "quality-excellence": "yellow",
  },
  "crisis": {
    "org-structure": "red",
    "compliance-docs": "red",
    "staff-accountability": "red",
    "leadership-practices": "yellow",
    "quality-excellence": "red",
  },
};

// Scenario-specific site prep completion percentages
export const scenarioSitePrepStatus = {
  "new-agency": { done: 4, in_progress: 3, not_started: 8 },
  "established-agency": { done: 12, in_progress: 2, not_started: 1 },
  "struggling-agency": { done: 5, in_progress: 4, not_started: 6 },
  "pre-survey": { done: 10, in_progress: 4, not_started: 1 },
  "renewal": { done: 7, in_progress: 5, not_started: 3 },
  "crisis": { done: 3, in_progress: 2, not_started: 10 },
};

export function useDemoScenarioState() {
  const [scenario, setScenario] = useState<DemoScenario>(() => {
    try {
      const stored = localStorage.getItem("demo-scenario");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const config = useMemo(() => {
    return scenario ? scenarioConfigs[scenario] : null;
  }, [scenario]);

  const calendarEvents = useMemo(() => {
    return scenario ? scenarioCalendarEvents[scenario] : [];
  }, [scenario]);

  const snapshotResults = useMemo(() => {
    return scenario ? scenarioSnapshotResults[scenario] : null;
  }, [scenario]);

  const sitePrepStatus = useMemo(() => {
    return scenario ? scenarioSitePrepStatus[scenario] : null;
  }, [scenario]);

  const updateScenario = (newScenario: DemoScenario) => {
    setScenario(newScenario);
    localStorage.setItem("demo-scenario", JSON.stringify(newScenario));
  };

  const getScenarioName = () => {
    switch (scenario) {
      case "new-agency": return "New Agency";
      case "established-agency": return "High-Performing";
      case "struggling-agency": return "Struggling";
      case "pre-survey": return "Pre-Survey";
      case "renewal": return "Renewal Period";
      case "crisis": return "Crisis Response";
      default: return "Default";
    }
  };

  const getScenarioColor = () => {
    switch (scenario) {
      case "new-agency": return "bg-blue-500/10 text-blue-600 border-blue-200";
      case "established-agency": return "bg-emerald-500/10 text-emerald-600 border-emerald-200";
      case "struggling-agency": return "bg-red-500/10 text-red-600 border-red-200";
      case "pre-survey": return "bg-amber-500/10 text-amber-600 border-amber-200";
      case "renewal": return "bg-cyan-500/10 text-cyan-600 border-cyan-200";
      case "crisis": return "bg-rose-500/10 text-rose-600 border-rose-200";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return { 
    scenario, 
    config, 
    calendarEvents,
    snapshotResults,
    sitePrepStatus,
    updateScenario, 
    getScenarioName,
    getScenarioColor
  };
}
