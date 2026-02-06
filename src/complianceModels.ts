export type StatusColor = "green" | "yellow" | "red";

export interface ComplianceDomain {
  id: string;
  name: string;
  description: string;
}

export interface SitePrepItem {
  id: string;
  domainId: string;
  text: string;
  hint?: string;
}

export type SitePrepStatus = "not_started" | "in_progress" | "done";

export interface SitePrepItemState {
  itemId: string;
  status: SitePrepStatus;
  dueDate?: string;
  assignedTo?: string;
  notes?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  location?: string;
}

export interface TrainingRequirement {
  id: string;
  name: string;
  description: string;
  appliesToRoles: string[];
  renewalMonths: number;
}

export interface StaffTrainingStatus {
  staffId: string;
  trainingId: string;
  completedOn: string;
  expiresOn?: string;
}

export type LogType =
  | "Home visit"
  | "File audit"
  | "Medication check"
  | "Internal monitoring"
  | "Training";

export type ConsultantLogType =
  | "Site Review"
  | "Policy Audit"
  | "Client Consultation"
  | "Mock Survey"
  | "Corrective Action Follow-up"
  | "Training Delivered";

export interface LogEntry {
  id: string;
  type: LogType | ConsultantLogType;
  location: string;
  date: string;
  notes: string;
}

export type CapacityRating = "low" | "medium" | "high";
export type RiskRating = "low" | "medium" | "high";

export interface IdeaInput {
  id: string;
  name: string;
  description: string;
  serviceType: string;
  countiesServed: string;
  payorMix: string;
  expectedStaffNeeded: number;
  currentComplianceRisk: RiskRating;
  currentStaffCapacity: CapacityRating;
  documentationConfidence: CapacityRating;
  trainingRisk: RiskRating;
  revenuePotential: CapacityRating;
}

export interface IdeaEvaluationResult {
  ideaId: string;
  overallColor: StatusColor;
  summary: string;
  keyPoints: string[];
}

// Sample data for domains
export const complianceDomains: ComplianceDomain[] = [
  {
    id: "structure",
    name: "Structure",
    description: "Policies, procedures, and organizational documentation",
  },
  {
    id: "compliance",
    name: "Compliance",
    description: "Regulatory adherence and certification tracking",
  },
  {
    id: "accountability",
    name: "Accountability",
    description: "Staff performance, supervision, and training records",
  },
  {
    id: "leadership",
    name: "Leadership",
    description: "Succession planning and leadership development",
  },
  {
    id: "excellence",
    name: "Excellence",
    description: "Service quality and individual outcomes",
  },
];

// Sample site prep items
export const sitePrepItems: SitePrepItem[] = [
  // Structure
  { id: "sp1", domainId: "structure", text: "Policy manual is current and accessible", hint: "Check last review date" },
  { id: "sp2", domainId: "structure", text: "Org chart matches current roles", hint: "Compare to actual staff" },
  { id: "sp3", domainId: "structure", text: "Emergency procedures posted", hint: "All locations" },
  { id: "sp4", domainId: "structure", text: "Job descriptions on file for all positions" },
  // Compliance
  { id: "sp5", domainId: "compliance", text: "All staff CPR certifications current" },
  { id: "sp6", domainId: "compliance", text: "Background checks complete and filed" },
  { id: "sp7", domainId: "compliance", text: "MUI reports submitted on time" },
  { id: "sp8", domainId: "compliance", text: "Rights restrictions properly documented" },
  // Accountability
  { id: "sp9", domainId: "accountability", text: "Annual performance reviews completed" },
  { id: "sp10", domainId: "accountability", text: "DSP supervision logs current" },
  { id: "sp11", domainId: "accountability", text: "Training tracking system up to date" },
  // Leadership
  { id: "sp12", domainId: "leadership", text: "Succession plan documented" },
  { id: "sp13", domainId: "leadership", text: "Leadership training completed" },
  // Excellence
  { id: "sp14", domainId: "excellence", text: "ISP outcomes being tracked" },
  { id: "sp15", domainId: "excellence", text: "Quality improvement actions documented" },
  { id: "sp16", domainId: "excellence", text: "Individual satisfaction surveys conducted" },
];

// Sample training requirements
export const trainingRequirements: TrainingRequirement[] = [
  { id: "tr1", name: "CPR/First Aid", description: "Cardiopulmonary resuscitation and first aid", appliesToRoles: ["DSP", "Supervisor", "Administrator"], renewalMonths: 24 },
  { id: "tr2", name: "Medication Administration", description: "DODD medication administration certification", appliesToRoles: ["DSP", "Supervisor"], renewalMonths: 12 },
  { id: "tr3", name: "DODD Core Training", description: "Required core competency training", appliesToRoles: ["DSP", "Supervisor", "Administrator"], renewalMonths: 12 },
  { id: "tr4", name: "Rights & Dignity", description: "Individual rights and dignity training", appliesToRoles: ["DSP", "Supervisor", "Administrator"], renewalMonths: 12 },
  { id: "tr5", name: "Positive Behavior Support", description: "Behavior support and intervention", appliesToRoles: ["DSP", "Supervisor"], renewalMonths: 12 },
  { id: "tr6", name: "Driver Safety", description: "Safe driving and transportation", appliesToRoles: ["DSP", "Driver"], renewalMonths: 24 },
];

// Sample staff
export const sampleStaff: StaffMember[] = [
  { id: "s1", name: "Maria Johnson", role: "DSP", location: "Main Office" },
  { id: "s2", name: "James Williams", role: "DSP", location: "North Site" },
  { id: "s3", name: "Sarah Davis", role: "Supervisor", location: "Main Office" },
  { id: "s4", name: "Michael Brown", role: "Administrator", location: "Main Office" },
  { id: "s5", name: "Emily Wilson", role: "DSP", location: "South Site" },
];

// Log types for the dropdown
export const logTypes: LogType[] = [
  "Home visit",
  "File audit",
  "Medication check",
  "Internal monitoring",
  "Training",
];

export const consultantLogTypes: ConsultantLogType[] = [
  "Site Review",
  "Policy Audit",
  "Client Consultation",
  "Mock Survey",
  "Corrective Action Follow-up",
  "Training Delivered",
];

// Service types for decision tool
export const serviceTypes = [
  "New waiver service",
  "Expand existing program",
  "New facility/location",
  "New staff role",
  "Technology implementation",
  "Other",
];
