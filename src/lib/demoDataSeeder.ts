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

// Demo compliance logs - with isDemo flag for selective clearing
export const demoComplianceLogs: (LogEntry & { isDemo: boolean })[] = [
  { id: "log-1", type: "Home visit", location: "John Smith's Residence", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Monthly home visit completed. All documentation current. Reviewed ISP goals with individual.", isDemo: true },
  { id: "log-2", type: "File audit", location: "Main Office - Active Files", date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Audited 10 active files. 2 missing signatures identified and corrected same day.", isDemo: true },
  { id: "log-3", type: "Medication check", location: "North Site", date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "All medication counts accurate. MAR documentation complete.", isDemo: true },
  { id: "log-4", type: "Internal monitoring", location: "All Locations", date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Quarterly internal monitoring review. No citations. 3 minor recommendations documented.", isDemo: true },
  { id: "log-5", type: "Home visit", location: "Mary Johnson's Residence", date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Unannounced visit. Staff providing quality support. Individual engaged in community activities.", isDemo: true },
  { id: "log-6", type: "File audit", location: "Terminated Files - Archive", date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Reviewed 5 terminated files for retention compliance. All properly stored.", isDemo: true },
  { id: "log-7", type: "Medication check", location: "South Community Home", date: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Weekly med check. One PRN discrepancy found - staff retrained.", isDemo: true },
  { id: "log-8", type: "Home visit", location: "Robert Davis's Residence", date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Monthly visit with SSA present. Discussed upcoming ISP meeting.", isDemo: true },
];

// Demo consultant activity logs
export const demoConsultantLogs: (LogEntry & { isDemo: boolean })[] = [
  { id: "clog-1", type: "Site Review", location: "Sunrise Group Home", date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Annual site walkthrough. Fire safety plan updated. Minor documentation gaps in med admin records — corrective action plan issued.", isDemo: true },
  { id: "clog-2", type: "Client Consultation", location: "ABC Community Services", date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Quarterly strategy session. Reviewed expansion into shared living. Discussed staffing ratios and county SSA relationships.", isDemo: true },
  { id: "clog-3", type: "Policy Audit", location: "Harmony Home Health", date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Full policy manual review. Updated incident reporting procedures to align with OAC 5123:2-17-02. 4 policies revised.", isDemo: true },
  { id: "clog-4", type: "Mock Survey", location: "Bright Futures ICF", date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Conducted mock DODD survey. Scored 87/100. Key gaps: staff training documentation and ISP goal alignment.", isDemo: true },
  { id: "clog-5", type: "Corrective Action Follow-up", location: "Sunrise Group Home", date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Verified all 3 corrective items from Jan site review are resolved. Med admin records now current. Staff retraining complete.", isDemo: true },
  { id: "clog-6", type: "Training Delivered", location: "ABC Community Services — All Staff", date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Delivered 2-hour rights & dignity training to 12 DSPs. Pre/post quiz scores improved 34%. Certificates issued.", isDemo: true },
  { id: "clog-7", type: "Client Consultation", location: "Maple Ridge Agency", date: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "New client onboarding. Assessed current compliance posture — significant gaps in background check documentation and EVV setup.", isDemo: true },
  { id: "clog-8", type: "Policy Audit", location: "Bright Futures ICF", date: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], notes: "Pre-survey policy review. Updated emergency evacuation procedures and medication error reporting workflows.", isDemo: true },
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

// Demo mindset journal entries (Transformation Journal)
export const demoMindsetJournalEntries = [
  {
    id: "mj-1",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    type: "leadership" as const,
    icantReflection: "I CAN'T seem to find enough time to complete all the documentation requirements while also being present for my team.",
    iwillCommitment: "I WILL block 2 hours every morning specifically for documentation before meetings start.",
    gratitude: "Grateful for Sarah's leadership during the difficult family meeting yesterday. Our team really showed up.",
    todaysFocus: "Complete ISP reviews for 3 individuals",
    wins: "Successfully navigated a challenging conversation with a guardian about service changes. They felt heard and we reached a good solution together.",
    challenges: "Staff calling off at the last minute continues to be an issue. Need to address root cause.",
    tomorrowIntention: "Start the day with intention-setting before checking email"
  },
  {
    id: "mj-2", 
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    type: "leadership" as const,
    icantReflection: "I CAN'T delegate effectively because I worry no one will do it as well as I would.",
    iwillCommitment: "I WILL delegate the training schedule to Maria this week and trust her to handle it.",
    gratitude: "The positive feedback from DODD on our last monitoring visit. All that preparation paid off.",
    todaysFocus: "Meet with each supervisor for 15-minute check-ins",
    wins: "Onboarded our new DSP ahead of schedule. She's already showing great promise with individuals.",
    challenges: "Budget review revealed we're overspending on overtime. Need to address scheduling.",
    tomorrowIntention: "Lead the team meeting with vulnerability and ask for honest feedback"
  },
  {
    id: "mj-3",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    type: "staff" as const,
    icantReflection: "I CAN'T remember all the documentation requirements for the new MUI reporting process.",
    iwillCommitment: "I WILL create a personal checklist and review it before each incident report submission.",
    gratitude: "John smiled and said 'thank you' today during our community outing. Those moments matter.",
    todaysFocus: "Complete medication administration refresher training",
    wins: "Helped Mary achieve one of her ISP goals - she made her first purchase independently at the store!",
    challenges: "Feeling overwhelmed with the number of training modules due this month.",
    tomorrowIntention: "Arrive 15 minutes early to review my documentation from yesterday"
  },
  {
    id: "mj-4",
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    type: "leadership" as const,
    icantReflection: "I CAN'T seem to get buy-in from the team on our new quality improvement initiative.",
    iwillCommitment: "I WILL schedule individual conversations to understand each team member's concerns and ideas.",
    gratitude: "Our board chair's unwavering support and trust in our direction. It means everything.",
    todaysFocus: "Finalize Q4 strategic priorities",
    wins: "Received notification of 100% compliance on medication administration audit.",
    challenges: "Communication breakdown between day and evening shifts causing inconsistencies.",
    tomorrowIntention: "Celebrate the team's wins publicly before diving into challenges"
  },
  {
    id: "mj-5",
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    type: "staff" as const,
    icantReflection: "I CAN'T handle the family member who constantly criticizes our care.",
    iwillCommitment: "I WILL approach the next interaction with curiosity about their concerns rather than defensiveness.",
    gratitude: "My supervisor took time to recognize my hard work this week. Felt seen and appreciated.",
    todaysFocus: "Shadow the new hire and share what I've learned",
    wins: "Successfully de-escalated a challenging behavior situation using the techniques from training.",
    challenges: "Balancing documentation requirements with being present for individuals in the moment.",
    tomorrowIntention: "Focus on one individual at a time instead of multitasking during interactions"
  },
  {
    id: "mj-6",
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    type: "leadership" as const,
    icantReflection: "I CAN'T grow the organization without sacrificing quality of care.",
    iwillCommitment: "I WILL develop a growth framework that ties expansion directly to quality metrics.",
    gratitude: "The dedication of our staff who go above and beyond every single day.",
    todaysFocus: "Review expansion proposal with realistic quality safeguards",
    wins: "Secured partnership with county board for additional referrals based on our quality reputation.",
    challenges: "Finding qualified candidates who share our values and commitment to person-centered care.",
    tomorrowIntention: "Revisit our mission statement and ensure all decisions align with it"
  }
];

// Demo staff onboarding data - matches NewHire interface from StaffOnboardingPage
export interface DemoOnboardingTask {
  id: string;
  category: string;
  title: string;
  description: string;
  required: boolean;
  dueInDays: number;
  completed: boolean;
  completedDate?: string;
  attachments: Array<{ id: string; fileName: string; fileUrl: string; uploadedAt: string }>;
}

export interface DemoNewHire {
  id: string;
  firstName: string;
  lastName: string;
  position: string;
  startDate: string;
  tasks: DemoOnboardingTask[];
}

// Helper to create tasks with varied completion status
const createOnboardingTasks = (completionPattern: Record<string, boolean>): DemoOnboardingTask[] => [
  // Pre-Hire Documentation
  { id: "t1", category: "documentation", title: "Background Check (BCI/FBI)", description: "Complete criminal background check through WebCheck", required: true, dueInDays: -7, completed: completionPattern["t1"] ?? false, completedDate: completionPattern["t1"] ? new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() : undefined, attachments: [] },
  { id: "t2", category: "documentation", title: "Abuser Registry Check", description: "Verify against Ohio Abuser Registry", required: true, dueInDays: -7, completed: completionPattern["t2"] ?? false, completedDate: completionPattern["t2"] ? new Date(Date.now() - 19 * 24 * 60 * 60 * 1000).toISOString() : undefined, attachments: [] },
  { id: "t3", category: "documentation", title: "Driver's License Verification", description: "Copy of valid driver's license on file", required: true, dueInDays: 0, completed: completionPattern["t3"] ?? false, completedDate: completionPattern["t3"] ? new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString() : undefined, attachments: [] },
  { id: "t4", category: "documentation", title: "Auto Insurance Verification", description: "Proof of current auto insurance", required: true, dueInDays: 0, completed: completionPattern["t4"] ?? false, attachments: [] },
  { id: "t5", category: "documentation", title: "Physical/TB Test", description: "Health clearance documentation", required: true, dueInDays: 0, completed: completionPattern["t5"] ?? false, attachments: [] },
  { id: "t6", category: "documentation", title: "I-9 Employment Eligibility", description: "Complete I-9 form with proper documentation", required: true, dueInDays: 3, completed: completionPattern["t6"] ?? false, attachments: [] },
  { id: "t7", category: "documentation", title: "W-4 Tax Withholding", description: "Federal tax withholding form", required: true, dueInDays: 3, completed: completionPattern["t7"] ?? false, attachments: [] },
  // Training
  { id: "t8", category: "training", title: "First Aid/CPR Certification", description: "Valid First Aid and CPR certification", required: true, dueInDays: 30, completed: completionPattern["t8"] ?? false, attachments: [] },
  { id: "t9", category: "training", title: "Medication Administration", description: "Complete medication administration training", required: true, dueInDays: 30, completed: completionPattern["t9"] ?? false, attachments: [] },
  { id: "t10", category: "training", title: "Individual Rights Training", description: "Training on individual rights and dignity", required: true, dueInDays: 14, completed: completionPattern["t10"] ?? false, attachments: [] },
  { id: "t11", category: "training", title: "Abuse/Neglect Prevention", description: "MUI/UI prevention and reporting training", required: true, dueInDays: 14, completed: completionPattern["t11"] ?? false, attachments: [] },
  { id: "t12", category: "training", title: "HIPAA Training", description: "Privacy and confidentiality training", required: true, dueInDays: 7, completed: completionPattern["t12"] ?? false, attachments: [] },
  { id: "t13", category: "training", title: "Person-Centered Planning", description: "Understanding ISPs and person-centered approaches", required: true, dueInDays: 30, completed: completionPattern["t13"] ?? false, attachments: [] },
  // Compliance
  { id: "t14", category: "compliance", title: "Policy Manual Review", description: "Review and sign acknowledgment of agency policies", required: true, dueInDays: 7, completed: completionPattern["t14"] ?? false, attachments: [] },
  { id: "t15", category: "compliance", title: "Emergency Procedures", description: "Review emergency protocols and evacuation procedures", required: true, dueInDays: 7, completed: completionPattern["t15"] ?? false, attachments: [] },
  { id: "t16", category: "compliance", title: "Incident Reporting Training", description: "Understanding MUI/UI reporting requirements", required: true, dueInDays: 14, completed: completionPattern["t16"] ?? false, attachments: [] },
  { id: "t17", category: "compliance", title: "Documentation Standards", description: "Training on proper documentation requirements", required: true, dueInDays: 14, completed: completionPattern["t17"] ?? false, attachments: [] },
  // Orientation
  { id: "t18", category: "orientation", title: "Agency Overview", description: "Mission, vision, and organizational structure", required: true, dueInDays: 1, completed: completionPattern["t18"] ?? false, attachments: [] },
  { id: "t19", category: "orientation", title: "Meet Supervisor", description: "Initial meeting with direct supervisor", required: true, dueInDays: 1, completed: completionPattern["t19"] ?? false, attachments: [] },
  { id: "t20", category: "orientation", title: "Workplace Safety Tour", description: "Review of safety equipment and protocols", required: true, dueInDays: 1, completed: completionPattern["t20"] ?? false, attachments: [] },
  { id: "t21", category: "orientation", title: "Individual Introductions", description: "Meet individuals they will be supporting", required: true, dueInDays: 7, completed: completionPattern["t21"] ?? false, attachments: [] },
];

export const demoStaffOnboarding: DemoNewHire[] = [
  { 
    id: "demo-hire-1", 
    firstName: "Alex",
    lastName: "Thompson",
    position: "Direct Support Professional",
    startDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tasks: createOnboardingTasks({
      t1: true, t2: true, t3: true, t4: true, t5: true, t6: true, t7: true,
      t8: false, t9: false, t10: true, t11: true, t12: true, t13: false,
      t14: true, t15: true, t16: false, t17: false,
      t18: true, t19: true, t20: true, t21: true,
    })
  },
  { 
    id: "demo-hire-2", 
    firstName: "Jordan",
    lastName: "Rivera",
    position: "QIDP",
    startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tasks: createOnboardingTasks({
      t1: true, t2: true, t3: true, t4: true, t5: true, t6: true, t7: true,
      t8: true, t9: true, t10: true, t11: true, t12: true, t13: true,
      t14: true, t15: true, t16: true, t17: true,
      t18: true, t19: true, t20: true, t21: true,
    })
  },
  { 
    id: "demo-hire-3", 
    firstName: "Casey",
    lastName: "Martinez",
    position: "Direct Support Professional",
    startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tasks: createOnboardingTasks({
      t1: true, t2: true, t3: false, t4: false, t5: false, t6: false, t7: false,
      t8: false, t9: false, t10: false, t11: false, t12: false, t13: false,
      t14: false, t15: false, t16: false, t17: false,
      t18: true, t19: true, t20: false, t21: false,
    })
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
  localStorage.setItem("consultantActivityLogs", JSON.stringify(demoConsultantLogs));
  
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
  
  // Agency startup progress
  localStorage.setItem("agencyStartupProgress", JSON.stringify(demoAgencyStartupProgress));
  
  console.log("✅ Demo data seeded successfully!");
}

// Function to clear all demo data while preserving user-entered data
export function clearDemoData(): void {
  // Import utilities for selective clearing
  const DEMO_ONLY_KEYS = [
    "complianceResults",
    "complianceAnswers", 
    "snapshotDate",
    "qualifyingAnswers",
    "fdc-site-prep",
    "fdc-site-visit-date",
    "fdc-training-status",
    "ideaEvaluations",
    "demoIdeaEvaluatorData",
    "demoIdeaFormData",
    "sitePrep-checklist",
    "training-matrix",
    "mindset-journal-entries",
    "staff-onboarding",
    "agencyStartupProgress",
    "demo-settings",
    "demo-scenario",
    "demo_tts_autoplay_done",
    "mits-submissions",
  ];

  // Keys that contain mixed user/demo data - filter instead of remove
  const MIXED_DATA_KEYS = [
    "billing-claims",
    "billing-calendar-events",
    "evv-records",
    "evv-discrepancies",
    "onboarding-new-hires",
    "documentVault",
    "pocTemplates",
    "complianceLogs",
    "consultantActivityLogs",
    "compliance-logs",
  ];

  // Clear demo-only keys completely
  DEMO_ONLY_KEYS.forEach(key => localStorage.removeItem(key));
  
  // For mixed data keys, filter out only demo records and preserve user data
  MIXED_DATA_KEYS.forEach(key => {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return;
      
      const records = JSON.parse(stored);
      if (!Array.isArray(records)) return;
      
      // Filter out records with isDemo flag
      const userRecords = records.filter((record: { isDemo?: boolean }) => !record.isDemo);
      
      if (userRecords.length > 0) {
        localStorage.setItem(key, JSON.stringify(userRecords));
        console.log(`📦 Preserved ${userRecords.length} user records in ${key}`);
      } else {
        localStorage.removeItem(key);
      }
    } catch (error) {
      console.error(`Error filtering ${key}:`, error);
      // Don't remove on error - preserve user data
    }
  });

  // Clear demo mode flag
  localStorage.removeItem("demo-mode");
  
  console.log("🗑️ Demo data cleared! User data preserved.");
}
// Demo Training Matrix data with variety of statuses
export interface DemoTrainingCompletion {
  id: string;
  staff_id: string;
  training_name: string;
  completion_date: string;
  expiration_date: string | null;
}

export interface DemoTrainingStaff {
  id: string;
  first_name: string;
  last_name: string;
  position: string;
}

// Sample staff for training matrix - 10 staff members with variety of positions (including Voc-Hab)
export const demoTrainingStaff: DemoTrainingStaff[] = [
  { id: "demo-staff-1", first_name: "Sarah", last_name: "Johnson", position: "DSP" },
  { id: "demo-staff-2", first_name: "Marcus", last_name: "Williams", position: "DSP" },
  { id: "demo-staff-3", first_name: "Emily", last_name: "Chen", position: "Supervisor" },
  { id: "demo-staff-4", first_name: "James", last_name: "Rodriguez", position: "DSP" },
  { id: "demo-staff-5", first_name: "Aisha", last_name: "Thompson", position: "Administrator" },
  { id: "demo-staff-6", first_name: "Michael", last_name: "Davis", position: "Driver" },
  { id: "demo-staff-7", first_name: "Jennifer", last_name: "Martinez", position: "Nurse" },
  { id: "demo-staff-8", first_name: "Robert", last_name: "Taylor", position: "DSP" },
  { id: "demo-staff-9", first_name: "Diana", last_name: "Foster", position: "Job Coach" },
  { id: "demo-staff-10", first_name: "Kevin", last_name: "Grant", position: "Job Coach" },
];

// Helper to generate dates relative to today
const daysFromNow = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
};

const daysAgo = (days: number) => daysFromNow(-days);

// Demo training completions with variety of statuses:
// - Current (expires > 30 days)
// - Expiring (expires <= 30 days)
// - Expired (past expiration)
// - Missing (no completion record)
export const demoTrainingCompletions: DemoTrainingCompletion[] = [
  // Sarah Johnson (DSP) - Fully compliant
  { id: "tc-1", staff_id: "demo-staff-1", training_name: "CPR/First Aid", completion_date: daysAgo(60), expiration_date: daysFromNow(670) },
  { id: "tc-2", staff_id: "demo-staff-1", training_name: "Medication Administration", completion_date: daysAgo(90), expiration_date: daysFromNow(275) },
  { id: "tc-3", staff_id: "demo-staff-1", training_name: "DODD Core Training", completion_date: daysAgo(45), expiration_date: daysFromNow(320) },
  { id: "tc-4", staff_id: "demo-staff-1", training_name: "Rights & Dignity", completion_date: daysAgo(100), expiration_date: daysFromNow(265) },
  { id: "tc-5", staff_id: "demo-staff-1", training_name: "Positive Behavior Support", completion_date: daysAgo(30), expiration_date: daysFromNow(335) },
  { id: "tc-6", staff_id: "demo-staff-1", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(180), expiration_date: daysFromNow(1645) },
  { id: "tc-7", staff_id: "demo-staff-1", training_name: "Abuse & Neglect Prevention", completion_date: daysAgo(50), expiration_date: daysFromNow(315) },
  { id: "tc-8", staff_id: "demo-staff-1", training_name: "HIPAA Privacy", completion_date: daysAgo(75), expiration_date: daysFromNow(290) },

  // Marcus Williams (DSP) - Has expired trainings (Critical)
  { id: "tc-9", staff_id: "demo-staff-2", training_name: "CPR/First Aid", completion_date: daysAgo(750), expiration_date: daysAgo(20) }, // EXPIRED
  { id: "tc-10", staff_id: "demo-staff-2", training_name: "Medication Administration", completion_date: daysAgo(400), expiration_date: daysAgo(35) }, // EXPIRED
  { id: "tc-11", staff_id: "demo-staff-2", training_name: "DODD Core Training", completion_date: daysAgo(200), expiration_date: daysFromNow(165) },
  { id: "tc-12", staff_id: "demo-staff-2", training_name: "Rights & Dignity", completion_date: daysAgo(300), expiration_date: daysFromNow(65) },
  { id: "tc-13", staff_id: "demo-staff-2", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(400), expiration_date: daysFromNow(1425) },
  // Missing: Positive Behavior Support, Abuse & Neglect, HIPAA

  // Emily Chen (Supervisor) - Expiring soon (Needs Attention)
  { id: "tc-14", staff_id: "demo-staff-3", training_name: "CPR/First Aid", completion_date: daysAgo(700), expiration_date: daysFromNow(30) }, // EXPIRING
  { id: "tc-15", staff_id: "demo-staff-3", training_name: "Medication Administration", completion_date: daysAgo(340), expiration_date: daysFromNow(25) }, // EXPIRING
  { id: "tc-16", staff_id: "demo-staff-3", training_name: "DODD Core Training", completion_date: daysAgo(100), expiration_date: daysFromNow(265) },
  { id: "tc-17", staff_id: "demo-staff-3", training_name: "Rights & Dignity", completion_date: daysAgo(120), expiration_date: daysFromNow(245) },
  { id: "tc-18", staff_id: "demo-staff-3", training_name: "Positive Behavior Support", completion_date: daysAgo(80), expiration_date: daysFromNow(285) },
  { id: "tc-19", staff_id: "demo-staff-3", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(200), expiration_date: daysFromNow(1625) },
  { id: "tc-20", staff_id: "demo-staff-3", training_name: "Abuse & Neglect Prevention", completion_date: daysAgo(150), expiration_date: daysFromNow(215) },
  { id: "tc-21", staff_id: "demo-staff-3", training_name: "HIPAA Privacy", completion_date: daysAgo(90), expiration_date: daysFromNow(275) },
  { id: "tc-22", staff_id: "demo-staff-3", training_name: "Empathy Initiative", completion_date: daysAgo(60), expiration_date: daysFromNow(305) },

  // James Rodriguez (DSP) - Fully compliant
  { id: "tc-23", staff_id: "demo-staff-4", training_name: "CPR/First Aid", completion_date: daysAgo(120), expiration_date: daysFromNow(610) },
  { id: "tc-24", staff_id: "demo-staff-4", training_name: "Medication Administration", completion_date: daysAgo(60), expiration_date: daysFromNow(305) },
  { id: "tc-25", staff_id: "demo-staff-4", training_name: "DODD Core Training", completion_date: daysAgo(30), expiration_date: daysFromNow(335) },
  { id: "tc-26", staff_id: "demo-staff-4", training_name: "Rights & Dignity", completion_date: daysAgo(45), expiration_date: daysFromNow(320) },
  { id: "tc-27", staff_id: "demo-staff-4", training_name: "Positive Behavior Support", completion_date: daysAgo(90), expiration_date: daysFromNow(275) },
  { id: "tc-28", staff_id: "demo-staff-4", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(100), expiration_date: daysFromNow(1725) },
  { id: "tc-29", staff_id: "demo-staff-4", training_name: "Abuse & Neglect Prevention", completion_date: daysAgo(75), expiration_date: daysFromNow(290) },
  { id: "tc-30", staff_id: "demo-staff-4", training_name: "HIPAA Privacy", completion_date: daysAgo(50), expiration_date: daysFromNow(315) },

  // Aisha Thompson (Administrator) - Has some missing (Needs Attention)
  { id: "tc-31", staff_id: "demo-staff-5", training_name: "DODD Core Training", completion_date: daysAgo(200), expiration_date: daysFromNow(165) },
  { id: "tc-32", staff_id: "demo-staff-5", training_name: "Rights & Dignity", completion_date: daysAgo(250), expiration_date: daysFromNow(115) },
  { id: "tc-33", staff_id: "demo-staff-5", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(300), expiration_date: daysFromNow(1525) },
  { id: "tc-34", staff_id: "demo-staff-5", training_name: "Empathy Initiative", completion_date: daysAgo(50), expiration_date: daysFromNow(315) },
  // Missing: Abuse & Neglect, HIPAA

  // Michael Davis (Driver) - Has expired (Critical)
  { id: "tc-35", staff_id: "demo-staff-6", training_name: "CPR/First Aid", completion_date: daysAgo(800), expiration_date: daysAgo(70) }, // EXPIRED
  { id: "tc-36", staff_id: "demo-staff-6", training_name: "Driver Safety", completion_date: daysAgo(100), expiration_date: daysFromNow(630) },
  { id: "tc-37", staff_id: "demo-staff-6", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(150), expiration_date: daysFromNow(1675) },
  { id: "tc-38", staff_id: "demo-staff-6", training_name: "Abuse & Neglect Prevention", completion_date: daysAgo(380), expiration_date: daysAgo(15) }, // EXPIRED
  { id: "tc-39", staff_id: "demo-staff-6", training_name: "HIPAA Privacy", completion_date: daysAgo(60), expiration_date: daysFromNow(305) },

  // Jennifer Martinez (Nurse) - Expiring soon (Needs Attention)
  { id: "tc-40", staff_id: "demo-staff-7", training_name: "CPR/First Aid", completion_date: daysAgo(710), expiration_date: daysFromNow(20) }, // EXPIRING
  { id: "tc-41", staff_id: "demo-staff-7", training_name: "Medication Administration", completion_date: daysAgo(100), expiration_date: daysFromNow(265) },
  { id: "tc-42", staff_id: "demo-staff-7", training_name: "Rights & Dignity", completion_date: daysAgo(80), expiration_date: daysFromNow(285) },
  { id: "tc-43", staff_id: "demo-staff-7", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(120), expiration_date: daysFromNow(1705) },
  { id: "tc-44", staff_id: "demo-staff-7", training_name: "Abuse & Neglect Prevention", completion_date: daysAgo(350), expiration_date: daysFromNow(15) }, // EXPIRING
  { id: "tc-45", staff_id: "demo-staff-7", training_name: "HIPAA Privacy", completion_date: daysAgo(90), expiration_date: daysFromNow(275) },

  // Robert Taylor (DSP) - Missing several trainings (Critical)
  { id: "tc-46", staff_id: "demo-staff-8", training_name: "CPR/First Aid", completion_date: daysAgo(30), expiration_date: daysFromNow(700) },
  { id: "tc-47", staff_id: "demo-staff-8", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(60), expiration_date: daysFromNow(1765) },
  // Missing: Medication Admin, DODD Core, Rights & Dignity, Positive Behavior, Abuse & Neglect, HIPAA

  // Diana Foster (Job Coach) - Mostly compliant, Driver Safety expiring
  { id: "tc-48", staff_id: "demo-staff-9", training_name: "CPR/First Aid", completion_date: daysAgo(90), expiration_date: daysFromNow(640) },
  { id: "tc-49", staff_id: "demo-staff-9", training_name: "DODD Core Training", completion_date: daysAgo(60), expiration_date: daysFromNow(305) },
  { id: "tc-50", staff_id: "demo-staff-9", training_name: "Rights & Dignity", completion_date: daysAgo(80), expiration_date: daysFromNow(285) },
  { id: "tc-51", staff_id: "demo-staff-9", training_name: "Positive Behavior Support", completion_date: daysAgo(45), expiration_date: daysFromNow(320) },
  { id: "tc-52", staff_id: "demo-staff-9", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(200), expiration_date: daysFromNow(1625) },
  { id: "tc-53", staff_id: "demo-staff-9", training_name: "Abuse & Neglect Prevention", completion_date: daysAgo(55), expiration_date: daysFromNow(310) },
  { id: "tc-54", staff_id: "demo-staff-9", training_name: "HIPAA Privacy", completion_date: daysAgo(70), expiration_date: daysFromNow(295) },
  { id: "tc-55", staff_id: "demo-staff-9", training_name: "Driver Safety", completion_date: daysAgo(710), expiration_date: daysFromNow(20) }, // EXPIRING

  // Kevin Grant (Job Coach) - Has expired CPR and missing Driver Safety (Critical)
  { id: "tc-56", staff_id: "demo-staff-10", training_name: "CPR/First Aid", completion_date: daysAgo(760), expiration_date: daysAgo(30) }, // EXPIRED
  { id: "tc-57", staff_id: "demo-staff-10", training_name: "DODD Core Training", completion_date: daysAgo(150), expiration_date: daysFromNow(215) },
  { id: "tc-58", staff_id: "demo-staff-10", training_name: "Rights & Dignity", completion_date: daysAgo(200), expiration_date: daysFromNow(165) },
  { id: "tc-59", staff_id: "demo-staff-10", training_name: "Background Check (BCI/FBI)", completion_date: daysAgo(300), expiration_date: daysFromNow(1525) },
  { id: "tc-60", staff_id: "demo-staff-10", training_name: "Abuse & Neglect Prevention", completion_date: daysAgo(100), expiration_date: daysFromNow(265) },
  { id: "tc-61", staff_id: "demo-staff-10", training_name: "HIPAA Privacy", completion_date: daysAgo(120), expiration_date: daysFromNow(245) },
  // Missing: Positive Behavior Support, Driver Safety
];

// Check if demo data is already seeded
export function isDemoDataSeeded(): boolean {
  return !!(
    localStorage.getItem("complianceResults") &&
    localStorage.getItem("fdc-site-prep") &&
    localStorage.getItem("demo-mode") === "true"
  );
}
