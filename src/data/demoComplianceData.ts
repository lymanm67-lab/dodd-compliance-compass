// Demo data for compliance-related pages

export const demoMockAuditResponses = {
  answers: {
    "policies-current": { value: "yes", notes: "All policies reviewed Q4 2024" },
    "staff-training": { value: "partial", notes: "2 staff pending CPR renewal" },
    "individual-rights": { value: "yes", notes: "" },
    "medication-admin": { value: "yes", notes: "MAR system implemented" },
    "incident-reporting": { value: "yes", notes: "" },
    "background-checks": { value: "yes", notes: "All current within 5 years" },
    "fire-drills": { value: "yes", notes: "Monthly drills documented" },
    "emergency-plans": { value: "partial", notes: "Needs update for new location" },
    "documentation": { value: "yes", notes: "EVV system compliant" },
    "supervision": { value: "yes", notes: "" },
  },
  score: 85,
  riskLevel: "low",
  completedAt: new Date().toISOString(),
  actionItems: [
    { priority: "high", item: "Complete CPR renewal for 2 staff members", dueDate: "2025-02-15" },
    { priority: "medium", item: "Update emergency plans for new service location", dueDate: "2025-03-01" },
    { priority: "low", item: "Schedule annual policy review meeting", dueDate: "2025-04-01" },
  ],
};

export const demoHRScenarios = {
  completedScenarios: [
    { id: "bg-check-1", title: "Background Check Red Flag", score: 100, completedAt: "2025-01-15" },
    { id: "termination-1", title: "Performance-Based Termination", score: 80, completedAt: "2025-01-20" },
    { id: "investigation-1", title: "Workplace Investigation", score: 90, completedAt: "2025-01-25" },
  ],
  totalPoints: 270,
  badges: [
    { id: "hr-novice", name: "HR Novice", earnedAt: "2025-01-15" },
    { id: "investigator", name: "Workplace Investigator", earnedAt: "2025-01-25" },
  ],
};

export const demoMUIIncidents = [
  {
    id: "mui-demo-1",
    category: "significant_injury",
    title: "Fall During Community Outing",
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    status: "under_investigation",
    reportedBy: "Sarah Johnson, DSP",
    individual: "John D. (Initials)",
    summary: "Individual slipped on wet floor at community center. Minor wrist sprain, ER visit for X-ray.",
    reportingDeadline: "Met - reported within 24 hours",
  },
  {
    id: "mui-demo-2",
    category: "medication_error",
    title: "Medication Administration Error",
    date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    status: "closed",
    reportedBy: "Michael Chen, RN",
    individual: "Mary S. (Initials)",
    summary: "Morning medication given 1 hour early. No adverse effects. Physician notified.",
    reportingDeadline: "Met - reported same day",
  },
  {
    id: "mui-demo-3",
    category: "rights_violation",
    title: "Privacy Concern",
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    status: "pending_review",
    reportedBy: "Emily Martinez, Program Manager",
    individual: "Robert K. (Initials)",
    summary: "Individual reported another resident entered their room without permission.",
    reportingDeadline: "Met - reported within 3 business days",
  },
];

export const demoBillingData = {
  claims: [
    {
      id: "claim-1",
      claimNumber: "CLM-2025-0142",
      client: "Maria J.",
      serviceDate: "2025-01-28",
      serviceCode: "T2021",
      units: 4,
      billedAmount: 156.00,
      status: "paid",
      paidAmount: 156.00,
      paidDate: "2025-02-01",
    },
    {
      id: "claim-2",
      claimNumber: "CLM-2025-0143",
      client: "James W.",
      serviceDate: "2025-01-29",
      serviceCode: "T2021",
      units: 6,
      billedAmount: 234.00,
      status: "pending",
      paidAmount: null,
      paidDate: null,
    },
    {
      id: "claim-3",
      claimNumber: "CLM-2025-0138",
      client: "Patricia D.",
      serviceDate: "2025-01-25",
      serviceCode: "T2022",
      units: 8,
      billedAmount: 280.00,
      status: "denied",
      paidAmount: 0,
      denialReason: "Prior auth required",
    },
  ],
  summary: {
    totalBilled: 12450.00,
    totalPaid: 9875.00,
    totalPending: 2100.00,
    totalDenied: 475.00,
    collectionRate: 79.3,
  },
  mcoProgress: {
    buckeye: { status: "approved", providerId: "BH-12345" },
    caresource: { status: "approved", providerId: "CS-67890" },
    molina: { status: "in_progress", applicationDate: "2025-01-15" },
    uhc: { status: "not_started" },
    aetna: { status: "approved", providerId: "AE-11223" },
    amerihealth: { status: "in_progress", applicationDate: "2025-01-20" },
  },
};

export const demoComplianceCalendarEvents = [
  {
    id: "event-1",
    title: "Staff CPR/First Aid Renewal",
    event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    event_type: "certification",
    status: "upcoming",
    description: "Group renewal scheduled with Red Cross",
  },
  {
    id: "event-2",
    title: "DODD Annual Review",
    event_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    event_type: "review",
    status: "upcoming",
    description: "Annual provider certification review",
  },
  {
    id: "event-3",
    title: "Fire Drill - Main Location",
    event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    event_type: "drill",
    status: "upcoming",
    description: "Monthly fire drill requirement",
  },
  {
    id: "event-4",
    title: "Policy Manual Update Deadline",
    event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    event_type: "deadline",
    status: "upcoming",
    description: "Annual policy review and updates",
  },
];
