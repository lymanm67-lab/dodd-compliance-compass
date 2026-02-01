import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { IncidentData } from "@/components/incident/IncidentStepContent";

// Sample demo incident scenarios
export const DEMO_INCIDENTS: Array<{
  id: string;
  title: string;
  category: string;
  data: IncidentData;
  completedSteps: number[];
}> = [
  {
    id: "demo-fall-injury",
    title: "Fall During Community Outing",
    category: "significant_injury",
    data: {
      category: "significant_injury",
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      time: "14:30",
      locations: ["Central Ohio Community Center, 456 Main St, Columbus OH 43215", "Parking lot near entrance"],
      individuals: ["Maria Johnson (DOB: 03/15/1985)"],
      description: "Individual slipped on wet floor near the entrance of the community center during a scheduled outing. She fell forward, catching herself with her hands. Staff immediately assisted her to a seated position. Individual complained of pain in right wrist and minor scrapes on both palms. First aid was administered on-site. Individual was transported to Riverside Methodist Hospital ER for X-ray evaluation. X-ray confirmed no fractures, diagnosed as wrist sprain. Individual returned home same day with wrist brace and follow-up appointment scheduled.",
      witnesses: "David Brown (DSP, employee ID: EMP-002), Sarah Wilson (Peer from program), Community Center staff member (name: Janet Miller)",
      immediateActions: "Applied ice pack to wrist, cleaned scrapes with antiseptic wipes, provided emotional support, transported to ER, contacted guardian Robert Johnson at 3:15 PM",
      reportedTo: "Supervisor Jane Smith notified via phone at 2:45 PM. Guardian Robert Johnson notified at 3:15 PM. County Board notification submitted same day.",
      staffInvolved: ["David Brown (DSP)", "Emily Martinez (Transportation)"],
    },
    completedSteps: [1, 2, 3],
  },
  {
    id: "demo-medication-error",
    title: "Medication Administration Error",
    category: "medication_error",
    data: {
      category: "medication_error",
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      time: "08:15",
      locations: ["Sunrise Group Home, 789 Oak Avenue, Cleveland OH 44114"],
      individuals: ["James Williams (DOB: 08/22/1972)"],
      description: "During morning medication pass, staff discovered that individual's blood pressure medication (Lisinopril 10mg) was administered at 7:00 AM instead of the prescribed time of 8:00 AM. Staff checked MAR and confirmed error. Individual's blood pressure was monitored: reading at 8:30 AM was 118/76 (within normal range). Physician Dr. Patterson was contacted and advised to continue monitoring every 2 hours for the next 6 hours. All subsequent readings remained within normal limits. No adverse effects observed.",
      witnesses: "Carlos Garcia (DSP on duty), Amanda Thompson (incoming shift DSP)",
      immediateActions: "Monitored vital signs, contacted on-call physician Dr. Patterson at 8:20 AM, documented error in MAR with red ink, initiated continuous monitoring protocol",
      reportedTo: "Supervisor Michael Chen notified at 8:25 AM. Pharmacy consultant notified at 9:00 AM. Guardian Linda Williams notified at 9:15 AM.",
      staffInvolved: ["Carlos Garcia (DSP - administered medication)", "Amanda Thompson (DSP - discovered error)"],
    },
    completedSteps: [1, 2],
  },
  {
    id: "demo-rights-violation",
    title: "Unauthorized Access to Personal Items",
    category: "rights_violation",
    data: {
      category: "rights_violation",
      date: new Date().toISOString().split("T")[0],
      time: "16:45",
      locations: ["Maple Street Residence, 321 Maple Street, Toledo OH 43604"],
      individuals: ["Michael Anderson (DOB: 05/18/1968)"],
      description: "Individual reported to staff that another resident entered his room without permission and went through his personal belongings while he was at day program. Individual stated his wallet was moved from his dresser to his bed, and some photos were removed from his album. Individual expressed feeling violated and upset. Staff confirmed door was not locked per individual's usual habit. No items appear to be missing. Individual requests that room door be equipped with a lock to which only he has a key.",
      witnesses: "Individual self-reported to Emily Martinez (DSP). Peer resident denied entering room.",
      immediateActions: "Provided emotional support to individual, documented individual's exact statements, secured personal belongings, reviewed house supervision logs, contacted ISP team about lock request",
      reportedTo: "Supervisor Sarah Williams notified at 5:00 PM. ISP team coordinator notified at 5:30 PM. Rights officer consultation requested.",
      staffInvolved: ["Emily Martinez (DSP - received report)", "David Brown (House supervisor)"],
    },
    completedSteps: [1],
  },
  {
    id: "demo-allegation-abuse",
    title: "Abuse Allegation - Verbal",
    category: "abuse",
    data: {
      category: "abuse",
      date: new Date().toISOString().split("T")[0],
      time: "11:30",
      locations: ["Day Program - Sunshine Activities Center, 555 Commerce Drive, Cincinnati OH 45202"],
      individuals: ["Patricia Davis (DOB: 11/30/1990)"],
      description: "Individual used her communication device to report to DSP Sarah Wilson that 'Staff John yelled at me and called me stupid during art class.' Individual appeared visibly upset, avoiding eye contact and rocking. When asked to clarify, individual typed: 'Yesterday afternoon art. He was mad I spilled paint.' Staff immediately ceased questioning to avoid contaminating potential investigation. Individual was provided comfort and reassurance that her disclosure was appropriate and she was not in trouble.",
      witnesses: "Sarah Wilson (DSP - received disclosure). Potential witnesses: Other individuals present during art class (to be identified by investigation).",
      immediateActions: "Stopped all questioning after initial disclosure, documented exact words from communication device with timestamp, ensured individual's immediate safety and emotional support, removed individual from area where alleged perpetrator may be present",
      reportedTo: "Administrator immediately notified at 11:35 AM. Alleged perpetrator removed from direct care pending investigation. County Board MUI hotline called at 11:45 AM. APS notified at 12:00 PM.",
      staffInvolved: ["Sarah Wilson (DSP - received disclosure)", "No staff investigated - awaiting APS/County Board direction"],
    },
    completedSteps: [1, 2, 3, 4],
  },
];

const DEMO_STORAGE_KEY = "incident_demo_mode";
const DEMO_ACTIVE_INCIDENT_KEY = "incident_demo_active";

export function useIncidentDemoData() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoActive, setIsDemoActive] = useState(() => {
    return localStorage.getItem(DEMO_STORAGE_KEY) === "true";
  });
  const [activeScenario, setActiveScenario] = useState<string | null>(() => {
    return localStorage.getItem(DEMO_ACTIVE_INCIDENT_KEY);
  });

  const loadDemoData = useCallback((scenarioId?: string) => {
    setIsLoading(true);
    
    try {
      const scenario = scenarioId 
        ? DEMO_INCIDENTS.find(d => d.id === scenarioId) 
        : DEMO_INCIDENTS[0];
      
      if (!scenario) {
        throw new Error("Demo scenario not found");
      }

      // Store demo mode flag
      localStorage.setItem(DEMO_STORAGE_KEY, "true");
      localStorage.setItem(DEMO_ACTIVE_INCIDENT_KEY, scenario.id);
      
      // Store the demo incident data as draft
      localStorage.setItem("incident_draft", JSON.stringify({
        incidentData: scenario.data,
        category: scenario.category,
        completedSteps: scenario.completedSteps,
        isDemo: true,
      }));

      setIsDemoActive(true);
      setActiveScenario(scenario.id);

      toast({
        title: "Demo Scenario Loaded",
        description: `"${scenario.title}" has been loaded with sample data.`,
      });

      // Reload to apply the demo data
      window.location.reload();
    } catch (error) {
      console.error("Error loading demo data:", error);
      toast({
        title: "Error",
        description: "Failed to load demo scenario. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const clearDemoData = useCallback(() => {
    setIsLoading(true);
    
    try {
      localStorage.removeItem(DEMO_STORAGE_KEY);
      localStorage.removeItem(DEMO_ACTIVE_INCIDENT_KEY);
      localStorage.removeItem("incident_draft");

      setIsDemoActive(false);
      setActiveScenario(null);

      toast({
        title: "Demo Data Cleared",
        description: "All sample incident data has been removed.",
      });

      window.location.reload();
    } catch (error) {
      console.error("Error clearing demo data:", error);
      toast({
        title: "Error",
        description: "Failed to clear demo data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const switchScenario = useCallback((scenarioId: string) => {
    loadDemoData(scenarioId);
  }, [loadDemoData]);

  const getActiveScenarioDetails = useCallback(() => {
    if (!activeScenario) return null;
    return DEMO_INCIDENTS.find(d => d.id === activeScenario) || null;
  }, [activeScenario]);

  return {
    isLoading,
    isDemoActive,
    activeScenario,
    demoScenarios: DEMO_INCIDENTS,
    loadDemoData,
    clearDemoData,
    switchScenario,
    getActiveScenarioDetails,
  };
}
