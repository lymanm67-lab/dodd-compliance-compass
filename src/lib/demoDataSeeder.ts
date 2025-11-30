// Demo data seeder for generating screenshots with realistic mock data

import { TrafficLight } from "@/complianceContent";

export interface DemoDataConfig {
  snapshotResults: Record<string, TrafficLight>;
  snapshotAnswers: Record<string, TrafficLight>;
  sitePrepProgress: { itemId: string; status: string; notes?: string; assignedTo?: string; dueDate?: string }[];
  siteVisitDate: string;
}

// Realistic snapshot results showing a mix of statuses
export const demoSnapshotResults: Record<string, TrafficLight> = {
  structure: "green",
  compliance: "yellow", 
  accountability: "green",
  leadership: "yellow",
  excellence: "red",
};

// Sample answers for each domain
export const demoSnapshotAnswers: Record<string, TrafficLight> = {
  // Structure domain - mostly green
  "q-structure-1": "green",
  "q-structure-2": "green",
  "q-structure-3": "green",
  "q-structure-4": "yellow",
  "q-structure-5": "green",
  // Compliance domain - mixed
  "q-compliance-1": "green",
  "q-compliance-2": "yellow",
  "q-compliance-3": "yellow",
  "q-compliance-4": "green",
  "q-compliance-5": "yellow",
  // Accountability domain - green
  "q-accountability-1": "green",
  "q-accountability-2": "green",
  "q-accountability-3": "green",
  "q-accountability-4": "green",
  "q-accountability-5": "yellow",
  // Leadership domain - mixed
  "q-leadership-1": "green",
  "q-leadership-2": "yellow",
  "q-leadership-3": "yellow",
  "q-leadership-4": "green",
  "q-leadership-5": "green",
  // Excellence domain - needs work
  "q-excellence-1": "yellow",
  "q-excellence-2": "red",
  "q-excellence-3": "yellow",
  "q-excellence-4": "red",
  "q-excellence-5": "yellow",
};

// Site prep progress items with various statuses (IDs match complianceModels.ts)
export const demoSitePrepProgress = [
  // Structure items (sp1-sp4)
  { itemId: "sp1", status: "done", notes: "Policy manual reviewed and updated last month. All sections current.", assignedTo: "Sarah Johnson" },
  { itemId: "sp2", status: "done", notes: "Org chart updated with new hire photos", assignedTo: "Mike Williams" },
  { itemId: "sp3", status: "in_progress", notes: "Main office done - need to post at North Site location", assignedTo: "Emma Davis" },
  { itemId: "sp4", status: "done", notes: "All job descriptions filed and current", assignedTo: "HR Department" },
  // Compliance items (sp5-sp8)
  { itemId: "sp5", status: "in_progress", notes: "3 staff need CPR renewal - scheduled for next week", assignedTo: "Training Coordinator" },
  { itemId: "sp6", status: "done", notes: "All background checks verified and filed", assignedTo: "HR Department" },
  { itemId: "sp7", status: "done", notes: "All MUI reports submitted within 3 days", assignedTo: "Maria Garcia" },
  { itemId: "sp8", status: "in_progress", notes: "Reviewing 2 restriction documents with guardian", assignedTo: "James Wilson" },
  // Accountability items (sp9-sp11)
  { itemId: "sp9", status: "done", notes: "All annual reviews completed in October", assignedTo: "Sarah Johnson" },
  { itemId: "sp10", status: "in_progress", notes: "November logs in progress - due end of month", assignedTo: "Mike Williams" },
  { itemId: "sp11", status: "done", notes: "Training tracker updated weekly", assignedTo: "Training Coordinator" },
  // Leadership items (sp12-sp13)
  { itemId: "sp12", status: "not_started", notes: "Need to schedule planning meeting with board", assignedTo: "Director" },
  { itemId: "sp13", status: "done", notes: "All supervisors completed leadership training", assignedTo: "Training Coordinator" },
  // Excellence items (sp14-sp16)
  { itemId: "sp14", status: "done", notes: "Quarterly outcome tracking completed", assignedTo: "Maria Garcia" },
  { itemId: "sp15", status: "in_progress", notes: "Implementing 2 new QI initiatives from last review", assignedTo: "Quality Team" },
  { itemId: "sp16", status: "done", notes: "Surveys completed - 94% satisfaction rate", assignedTo: "Emma Davis" },
];

// Site visit date (30 days from now)
export const demoSiteVisitDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

// Function to seed all demo data to localStorage
export function seedDemoData(): void {
  // Snapshot results for dashboard
  localStorage.setItem("complianceResults", JSON.stringify(demoSnapshotResults));
  localStorage.setItem("complianceAnswers", JSON.stringify(demoSnapshotAnswers));
  localStorage.setItem("snapshotDate", new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString());
  
  // Qualifying answers
  localStorage.setItem("qualifyingAnswers", JSON.stringify({
    workedWithConsultant: "no",
    budgetTier: "tier-2",
    email: "demo@example.com"
  }));
  
  // Site prep progress
  const sitePrepStates = demoSitePrepProgress.map(item => ({
    itemId: item.itemId,
    status: item.status,
    notes: item.notes || "",
    assignedTo: item.assignedTo || "",
    dueDate: item.status === "in_progress" 
      ? new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString()
      : undefined
  }));
  localStorage.setItem("fdc-site-prep", JSON.stringify(sitePrepStates));
  
  // Site visit date
  localStorage.setItem("fdc-site-visit-date", demoSiteVisitDate);
  
  // Enable demo mode
  localStorage.setItem("demo-mode", "true");
  
  // Training statuses (from storage.ts pattern)
  const trainingStatuses = [
    { staffId: "1", staffName: "Sarah Johnson", role: "DSP", completedModules: ["mod-1", "mod-2", "mod-3", "mod-4"], totalModules: 6, lastActivity: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
    { staffId: "2", staffName: "Mike Williams", role: "DSP", completedModules: ["mod-1", "mod-2"], totalModules: 6, lastActivity: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
    { staffId: "3", staffName: "Emma Davis", role: "Team Lead", completedModules: ["mod-1", "mod-2", "mod-3", "mod-4", "mod-5", "mod-6"], totalModules: 6, lastActivity: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    { staffId: "4", staffName: "James Wilson", role: "DSP", completedModules: ["mod-1"], totalModules: 6, lastActivity: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
    { staffId: "5", staffName: "Maria Garcia", role: "Supervisor", completedModules: ["mod-1", "mod-2", "mod-3", "mod-4", "mod-5", "mod-6"], totalModules: 6, lastActivity: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  ];
  localStorage.setItem("fdc-training-status", JSON.stringify(trainingStatuses));
  
  console.log("✅ Demo data seeded successfully!");
}

// Function to clear all demo data
export function clearDemoData(): void {
  localStorage.removeItem("complianceResults");
  localStorage.removeItem("complianceAnswers");
  localStorage.removeItem("snapshotDate");
  localStorage.removeItem("qualifyingAnswers");
  localStorage.removeItem("fdc-site-prep");
  localStorage.removeItem("fdc-site-visit-date");
  localStorage.removeItem("fdc-training-status");
  localStorage.removeItem("demo-mode");
  
  console.log("🗑️ Demo data cleared!");
}

// Check if demo data is already seeded
export function isDemoDataSeeded(): boolean {
  return !!(
    localStorage.getItem("complianceResults") &&
    localStorage.getItem("fdc-site-prep") &&
    localStorage.getItem("demo-mode") === "true"
  );
}
