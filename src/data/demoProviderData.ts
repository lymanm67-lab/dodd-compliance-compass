/**
 * Demo data for Provider Types & Funding page
 */

export const demoProviderProfile = {
  agencyName: "ABC Community Services LLC",
  providerType: "agency-provider",
  primaryWaiver: "Individual Options (IO)",
  counties: ["Franklin", "Delaware", "Licking"],
  certificationDate: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  staffCount: 12,
  individualsServed: 18,
  annualRevenue: "$485,000",
};

export const demoMCOEnrollmentProgress = [
  {
    mcoName: "Buckeye Health Plan",
    status: "active" as const,
    contractDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    providerId: "BHP-2024-1234",
    servicesApproved: ["Homemaker/Personal Care", "Community Integration", "Transportation"],
  },
  {
    mcoName: "Molina Healthcare",
    status: "active" as const,
    contractDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    providerId: "MOL-2024-5678",
    servicesApproved: ["Homemaker/Personal Care", "Adult Day Services"],
  },
  {
    mcoName: "CareSource",
    status: "pending" as const,
    applicationDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    notes: "Credentialing review in progress - estimated completion 2 weeks",
  },
  {
    mcoName: "United Healthcare",
    status: "not_started" as const,
    notes: "Application ready to submit after CareSource approval",
  },
  {
    mcoName: "Anthem",
    status: "not_started" as const,
  },
];

export const demoStartupCostScenario = {
  providerType: "agency-provider",
  location: "Columbus, OH",
  estimatedCosts: {
    businessFormation: 1500,
    insurance: 12000,
    certification: 2500,
    training: 4000,
    technology: 8000,
    marketing: 3000,
    workingCapital: 25000,
    total: 56000,
  },
  projectedTimeline: "4-6 months to first revenue",
  breakEvenEstimate: "12-18 months",
};

export const demoFundingScenarios = [
  {
    name: "Conservative Start",
    individualsServed: 5,
    monthlyRevenue: 12500,
    monthlyExpenses: 10000,
    netIncome: 2500,
    description: "Focus on quality with smaller caseload",
  },
  {
    name: "Growth Mode",
    individualsServed: 15,
    monthlyRevenue: 37500,
    monthlyExpenses: 28000,
    netIncome: 9500,
    description: "Balanced growth with reinvestment",
  },
  {
    name: "Scale Operations",
    individualsServed: 30,
    monthlyRevenue: 75000,
    monthlyExpenses: 52000,
    netIncome: 23000,
    description: "Multiple programs and locations",
  },
];
