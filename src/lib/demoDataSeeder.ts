// Demo data seeder for generating screenshots with realistic mock data

import { TrafficLight } from "@/complianceContent";
import { LogEntry, IdeaEvaluationResult } from "@/complianceModels";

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

// Demo compliance logs
export const demoComplianceLogs: LogEntry[] = [
  { id: "log-1", type: "Home visit", location: "John Smith's Residence", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Monthly home visit completed. All documentation current. Reviewed ISP goals with individual." },
  { id: "log-2", type: "File audit", location: "Main Office - Active Files", date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Audited 10 active files. 2 missing signatures identified and corrected same day." },
  { id: "log-3", type: "Medication check", location: "North Site", date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "All medication counts accurate. MAR documentation complete." },
  { id: "log-4", type: "Internal monitoring", location: "All Locations", date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Quarterly internal monitoring review. No citations. 3 minor recommendations documented." },
  { id: "log-5", type: "Home visit", location: "Mary Johnson's Residence", date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Unannounced visit. Staff providing quality support. Individual engaged in community activities." },
  { id: "log-6", type: "File audit", location: "Terminated Files - Archive", date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Reviewed 5 terminated files for retention compliance. All properly stored." },
  { id: "log-7", type: "Medication check", location: "South Community Home", date: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Weekly med check. One PRN discrepancy found - staff retrained." },
  { id: "log-8", type: "Home visit", location: "Robert Davis's Residence", date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Monthly visit with SSA present. Discussed upcoming ISP meeting." },
];

// Demo idea evaluations (for Decisions page)
export const demoIdeaEvaluations: IdeaEvaluationResult[] = [
  {
    ideaId: "eval-1",
    overallColor: "green",
    summary: "This idea shows strong potential with manageable risks. Consider moving forward with careful planning.",
    keyPoints: [
      "Strong staff capacity supports expansion",
      "Strong documentation practices reduce survey risk",
      "High revenue potential justifies the investment",
    ],
  },
  {
    ideaId: "eval-2",
    overallColor: "yellow",
    summary: "This idea has merit but requires addressing some key concerns before implementation.",
    keyPoints: [
      "Limited staff capacity may strain operations",
      "Documentation systems need strengthening before expansion",
      "Significant training investment will be required",
    ],
  },
  {
    ideaId: "eval-3",
    overallColor: "red",
    summary: "Significant risks identified. Consider postponing or substantially modifying this initiative.",
    keyPoints: [
      "High current compliance risk increases implementation complexity",
      "Limited staff capacity may strain operations",
      "Large staffing requirement increases complexity",
    ],
  },
];

// Demo data for Idea Evaluator page (full evaluation results)
export interface DemoIdeaEvaluation {
  id: string;
  name: string;
  category: string;
  description: string;
  formData: {
    ideaCategory: string;
    description: string;
    individualsAffected: string;
    staffCount: string;
    citationHistory: string;
    policyStatus: string;
    timeline: string;
    biggestFear: string;
  };
  result: {
    overallStatus: "green" | "yellow" | "red";
    overallScore: number;
    summary: string;
    dimensions: {
      complianceRisk: { score: number; label: string; explanation: string };
      operationalCapacity: { score: number; label: string; explanation: string };
      financialReality: { score: number; label: string; explanation: string };
      documentationLoad: { score: number; label: string; explanation: string };
      leadershipImpact: { score: number; label: string; explanation: string };
    };
    actionItems: {
      fixFirst: { title: string; description: string };
      monitoringStep: { title: string; description: string };
      trainingGap: { title: string; description: string };
    };
    recommendedCTA: "strategy_call" | "checklist" | "course";
  };
  date: string;
}

export const demoIdeaEvaluatorData: DemoIdeaEvaluation[] = [
  {
    id: "demo-idea-1",
    name: "Adult Day Services Expansion",
    category: "new_service",
    description: "We want to start offering Adult Day Services in Franklin County. We've had requests from 3 families and think there's strong demand. We already have a building with extra space that could be converted.",
    formData: {
      ideaCategory: "new_service",
      description: "We want to start offering Adult Day Services in Franklin County. We've had requests from 3 families and think there's strong demand. We already have a building with extra space that could be converted.",
      individualsAffected: "6-15",
      staffCount: "4-10",
      citationHistory: "none",
      policyStatus: "partial",
      timeline: "90_days",
      biggestFear: "Not having enough trained staff to maintain quality",
    },
    result: {
      overallStatus: "green",
      overallScore: 78,
      summary: "This idea has strong potential! Your clean compliance history and existing infrastructure give you a solid foundation. With proper planning and staff training, you can successfully launch Adult Day Services within your timeline.",
      dimensions: {
        complianceRisk: { 
          score: 85, 
          label: "Low Risk", 
          explanation: "Your clean citation history and existing operational experience position you well. Adult Day requires specific certifications but you have the foundation." 
        },
        operationalCapacity: { 
          score: 72, 
          label: "Manageable", 
          explanation: "You have adequate staff for initial launch. Plan for 1-2 additional hires within 90 days of opening to maintain quality ratios." 
        },
        financialReality: { 
          score: 80, 
          label: "Strong", 
          explanation: "Using existing space significantly reduces startup costs. Break-even projected within 6-8 months with 8+ individuals enrolled." 
        },
        documentationLoad: { 
          score: 68, 
          label: "Moderate", 
          explanation: "Adult Day has specific documentation requirements. Budget 40-60 hours for policy development and staff training on new forms." 
        },
        leadershipImpact: { 
          score: 75, 
          label: "Sustainable", 
          explanation: "Initial launch will require significant leadership attention. Plan to delegate other responsibilities during the first 90 days." 
        },
      },
      actionItems: {
        fixFirst: { 
          title: "Complete Adult Day certification requirements", 
          description: "Review OAC 5123-2-14 requirements and ensure your space meets all physical requirements before certification inspection." 
        },
        monitoringStep: { 
          title: "Develop quality metrics dashboard", 
          description: "Create tracking for attendance, incidents, satisfaction, and goal progress specific to day services." 
        },
        trainingGap: { 
          title: "Adult Day-specific staff training", 
          description: "Staff need training on group facilitation, activity planning, and managing individuals with varying support needs in a day setting." 
        },
      },
      recommendedCTA: "checklist",
    },
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-idea-2",
    name: "Remote Support Technology Pilot",
    category: "staffing_change",
    description: "We want to pilot remote support technology for 5 individuals who are mostly independent but need check-ins. This could help with our staffing challenges while still providing quality oversight.",
    formData: {
      ideaCategory: "staffing_change",
      description: "We want to pilot remote support technology for 5 individuals who are mostly independent but need check-ins. This could help with our staffing challenges while still providing quality oversight.",
      individualsAffected: "1-5",
      staffCount: "1-3",
      citationHistory: "past_resolved",
      policyStatus: "minimal",
      timeline: "60_days",
      biggestFear: "Technology failure leading to safety issues",
    },
    result: {
      overallStatus: "yellow",
      overallScore: 62,
      summary: "Remote support has potential but requires careful planning. Your past citation history means DODD will scrutinize this closely. Focus on developing comprehensive policies and backup systems before launch.",
      dimensions: {
        complianceRisk: { 
          score: 55, 
          label: "Elevated", 
          explanation: "Remote support is under heightened DODD scrutiny. Your past citations mean you need flawless documentation and clear safety protocols." 
        },
        operationalCapacity: { 
          score: 70, 
          label: "Adequate", 
          explanation: "Small pilot size is appropriate. Ensure staff have proper technology training and clear escalation procedures." 
        },
        financialReality: { 
          score: 75, 
          label: "Favorable", 
          explanation: "Technology costs ($200-400/month per individual) are offset by staffing efficiencies. ROI positive if done correctly." 
        },
        documentationLoad: { 
          score: 45, 
          label: "Heavy", 
          explanation: "Remote support requires extensive new policies, consent forms, backup plans, and monitoring documentation. Budget 60-80 hours minimum." 
        },
        leadershipImpact: { 
          score: 58, 
          label: "Significant", 
          explanation: "You'll need to be highly involved in oversight during the pilot. This is not a 'set it and forget it' solution." 
        },
      },
      actionItems: {
        fixFirst: { 
          title: "Develop comprehensive remote support policies", 
          description: "Create detailed policies covering technology requirements, backup procedures, emergency protocols, and documentation standards." 
        },
        monitoringStep: { 
          title: "Implement daily review process", 
          description: "Establish a daily review of all remote support contacts, response times, and any technology issues for the first 90 days." 
        },
        trainingGap: { 
          title: "Remote support staff competency", 
          description: "Staff need training on the technology, remote communication skills, and recognizing signs of concern through video/audio." 
        },
      },
      recommendedCTA: "strategy_call",
    },
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-idea-3",
    name: "Delaware County Expansion",
    category: "expand_county",
    description: "We want to expand services to Delaware County. We've had referrals from 2 SSAs there and the county board is actively looking for providers.",
    formData: {
      ideaCategory: "expand_county",
      description: "We want to expand services to Delaware County. We've had referrals from 2 SSAs there and the county board is actively looking for providers.",
      individualsAffected: "6-15",
      staffCount: "4-10",
      citationHistory: "recurring",
      policyStatus: "partial",
      timeline: "30_days",
      biggestFear: "Spreading ourselves too thin and dropping quality",
    },
    result: {
      overallStatus: "red",
      overallScore: 38,
      summary: "Hold on this expansion. Your recurring citation issues need to be fully resolved before taking on a new county. Expanding now significantly increases your risk of serious compliance problems.",
      dimensions: {
        complianceRisk: { 
          score: 25, 
          label: "High Risk", 
          explanation: "Recurring citations are a red flag for DODD. Expanding before resolving these issues could trigger enhanced monitoring or sanctions." 
        },
        operationalCapacity: { 
          score: 40, 
          label: "Strained", 
          explanation: "Your current staff is already stretched managing existing services. Adding geographic spread will dilute supervision." 
        },
        financialReality: { 
          score: 55, 
          label: "Uncertain", 
          explanation: "Travel costs and potential for citations could eliminate projected margins. Hidden costs of expansion often exceed projections." 
        },
        documentationLoad: { 
          score: 35, 
          label: "Overwhelming", 
          explanation: "With existing documentation gaps causing citations, adding more locations will make it harder to maintain compliance." 
        },
        leadershipImpact: { 
          score: 30, 
          label: "Critical", 
          explanation: "Your attention needs to be on fixing current issues, not managing expansion. Leadership bandwidth is your limiting factor." 
        },
      },
      actionItems: {
        fixFirst: { 
          title: "Resolve all open citations and implement POCs", 
          description: "Complete all corrective actions and demonstrate sustained compliance for at least 6 months before considering expansion." 
        },
        monitoringStep: { 
          title: "Achieve clean internal audit results", 
          description: "Conduct monthly internal audits and achieve 3 consecutive months with no findings before reconsidering." 
        },
        trainingGap: { 
          title: "Address root causes of recurring issues", 
          description: "Identify why citations keep recurring and implement systemic fixes, not just reactive corrections." 
        },
      },
      recommendedCTA: "strategy_call",
    },
    date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Demo form data for pre-filling the Idea Evaluator form
export const demoIdeaFormData = {
  ideaCategory: "new_service",
  description: "We want to start offering Adult Day Services in Franklin County. We've had requests from 3 families and think there's strong demand. We already have a building with extra space that could be converted.",
  individualsAffected: "6-15",
  staffCount: "4-10",
  citationHistory: "none",
  policyStatus: "partial",
  timeline: "90_days",
  biggestFear: "Not having enough trained staff to maintain quality",
};

// Demo training matrix data
export const demoTrainingMatrix = [
  { id: "tm-1", staffName: "Sarah Johnson", certification: "First Aid/CPR", expirationDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(), status: "current" },
  { id: "tm-2", staffName: "Mike Williams", certification: "First Aid/CPR", expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), status: "expiring" },
  { id: "tm-3", staffName: "Emma Davis", certification: "DSP Core Competency", expirationDate: new Date(Date.now() + 240 * 24 * 60 * 60 * 1000).toISOString(), status: "current" },
  { id: "tm-4", staffName: "James Wilson", certification: "Medication Administration", expirationDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(), status: "expiring" },
  { id: "tm-5", staffName: "Maria Garcia", certification: "Medication Administration", expirationDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(), status: "expiring" },
  { id: "tm-6", staffName: "Robert Taylor", certification: "Background Check (BCI)", expirationDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), status: "expired" },
  { id: "tm-7", staffName: "Lisa Brown", certification: "Rights & Dignity", expirationDate: new Date(Date.now() + 300 * 24 * 60 * 60 * 1000).toISOString(), status: "current" },
  { id: "tm-8", staffName: "Sarah Johnson", certification: "DODD Core Training", expirationDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(), status: "current" },
];

// Demo site prep checklist (for Analytics)
export const demoSitePrepChecklist = [
  { id: "spc-1", name: "Policy Manual Review", completed: true },
  { id: "spc-2", name: "Org Chart Updated", completed: true },
  { id: "spc-3", name: "Job Descriptions Current", completed: true },
  { id: "spc-4", name: "Staff Training Records", completed: false },
  { id: "spc-5", name: "Background Checks Filed", completed: true },
  { id: "spc-6", name: "Incident Reports Reviewed", completed: true },
  { id: "spc-7", name: "ISP Documentation", completed: false },
  { id: "spc-8", name: "Fire Drill Logs", completed: true },
  { id: "spc-9", name: "Medication Records", completed: true },
  { id: "spc-10", name: "Vehicle Maintenance Logs", completed: false },
];

// Demo mindset journal entries
export const demoMindsetJournalEntries = [
  { id: "mj-1", date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), mood: "good", gratitude: "Team pulled together during a challenging week", challenge: "Balancing admin tasks with direct support", insight: "Delegation is key to sustainable leadership" },
  { id: "mj-2", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), mood: "great", gratitude: "Positive feedback from an individual's family", challenge: "Scheduling conflicts with training", insight: "Early communication prevents last-minute scrambles" },
  { id: "mj-3", date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), mood: "okay", gratitude: "Coffee and quiet morning before the rush", challenge: "Documentation backlog building up", insight: "Need to block time daily for paperwork" },
  { id: "mj-4", date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), mood: "good", gratitude: "New staff member showing great initiative", challenge: "Budget constraints on equipment", insight: "Creative solutions often better than expensive ones" },
  { id: "mj-5", date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), mood: "great", gratitude: "Successful community outing for individuals", challenge: "Weather disrupted planned activities", insight: "Flexibility is a core leadership skill" },
];

// Demo staff onboarding data
export const demoStaffOnboarding = [
  { 
    id: "so-1", 
    staffName: "Alex Thompson", 
    startDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
    tasks: [
      { id: "t1", name: "Background Check Submitted", completed: true },
      { id: "t2", name: "Orientation Complete", completed: true },
      { id: "t3", name: "DSP Core Training Started", completed: true },
      { id: "t4", name: "First Aid/CPR Scheduled", completed: false },
      { id: "t5", name: "Shadow Shifts Complete", completed: false },
    ]
  },
  { 
    id: "so-2", 
    staffName: "Jordan Rivera", 
    startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    tasks: [
      { id: "t1", name: "Background Check Submitted", completed: true },
      { id: "t2", name: "Orientation Complete", completed: true },
      { id: "t3", name: "DSP Core Training Started", completed: true },
      { id: "t4", name: "First Aid/CPR Scheduled", completed: true },
      { id: "t5", name: "Shadow Shifts Complete", completed: true },
    ]
  },
  { 
    id: "so-3", 
    staffName: "Casey Martinez", 
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    tasks: [
      { id: "t1", name: "Background Check Submitted", completed: true },
      { id: "t2", name: "Orientation Complete", completed: false },
      { id: "t3", name: "DSP Core Training Started", completed: false },
      { id: "t4", name: "First Aid/CPR Scheduled", completed: false },
      { id: "t5", name: "Shadow Shifts Complete", completed: false },
    ]
  },
];

// Demo game plan progress
export const demoGamePlanProgress = {
  week1: { completed: ["w1-task1", "w1-task2", "w1-task3", "w1-task4", "w1-task5"], total: 5 },
  week2: { completed: ["w2-task1", "w2-task2", "w2-task3"], total: 5 },
  week3: { completed: ["w3-task1"], total: 5 },
  week4: { completed: [], total: 5 },
};

// Demo agency startup progress
export const demoAgencyStartupProgress = [
  { moduleId: "legal", stepId: "step-1", completed: true, notes: "LLC filed with Secretary of State" },
  { moduleId: "legal", stepId: "step-2", completed: true, notes: "EIN obtained" },
  { moduleId: "legal", stepId: "step-3", completed: false, notes: "" },
  { moduleId: "dodd", stepId: "step-1", completed: true, notes: "Initial application submitted" },
  { moduleId: "dodd", stepId: "step-2", completed: false, notes: "" },
  { moduleId: "operations", stepId: "step-1", completed: true, notes: "Office space secured" },
  { moduleId: "operations", stepId: "step-2", completed: true, notes: "Basic equipment purchased" },
];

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
  
  // Compliance logs for Activity Logs page
  localStorage.setItem("complianceLogs", JSON.stringify(demoComplianceLogs));
  
  // Idea evaluations for Decisions page
  localStorage.setItem("ideaEvaluations", JSON.stringify(demoIdeaEvaluations));
  
  // Idea Evaluator page data (full evaluations)
  localStorage.setItem("demoIdeaEvaluatorData", JSON.stringify(demoIdeaEvaluatorData));
  localStorage.setItem("demoIdeaFormData", JSON.stringify(demoIdeaFormData));
  
  // Analytics page data
  localStorage.setItem("sitePrep-checklist", JSON.stringify(demoSitePrepChecklist));
  localStorage.setItem("training-matrix", JSON.stringify(demoTrainingMatrix));
  localStorage.setItem("mindset-journal-entries", JSON.stringify(demoMindsetJournalEntries));
  localStorage.setItem("staff-onboarding", JSON.stringify(demoStaffOnboarding));
  localStorage.setItem("compliance-logs", JSON.stringify(demoComplianceLogs));
  
  // Game plan progress
  localStorage.setItem("gamePlanProgress", JSON.stringify(demoGamePlanProgress));
  
  // Agency startup progress
  localStorage.setItem("agencyStartupProgress", JSON.stringify(demoAgencyStartupProgress));
  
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
  localStorage.removeItem("complianceLogs");
  localStorage.removeItem("ideaEvaluations");
  localStorage.removeItem("demoIdeaEvaluatorData");
  localStorage.removeItem("demoIdeaFormData");
  localStorage.removeItem("sitePrep-checklist");
  localStorage.removeItem("training-matrix");
  localStorage.removeItem("mindset-journal-entries");
  localStorage.removeItem("staff-onboarding");
  localStorage.removeItem("compliance-logs");
  localStorage.removeItem("gamePlanProgress");
  localStorage.removeItem("agencyStartupProgress");
  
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
