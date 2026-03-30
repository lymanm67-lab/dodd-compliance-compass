/**
 * Provider-specific budget templates with pre-filled category allocations
 */

export interface BudgetTemplateCategory {
  name: string;
  percentAllocation: number; // % of total budget
  description: string;
}

export interface BudgetTemplate {
  id: string;
  label: string;
  description: string;
  categories: BudgetTemplateCategory[];
}

export const BUDGET_TEMPLATES: Record<string, BudgetTemplate> = {
  "group-home": {
    id: "group-home",
    label: "Group Home",
    description: "Residential care facility with 24/7 staffing",
    categories: [
      { name: "Staffing & Payroll", percentAllocation: 55, description: "DSPs, supervisors, nurses" },
      { name: "Facility Costs", percentAllocation: 12, description: "Rent/mortgage, utilities, maintenance" },
      { name: "Food & Household", percentAllocation: 8, description: "Groceries, cleaning supplies" },
      { name: "Vehicle Expenses", percentAllocation: 5, description: "Fuel, insurance, maintenance" },
      { name: "Insurance & Compliance", percentAllocation: 6, description: "Liability, workers comp, licensing" },
      { name: "Training & Development", percentAllocation: 3, description: "Staff certifications, CEUs" },
      { name: "Office & Admin", percentAllocation: 4, description: "Software, supplies, phone" },
      { name: "Client Activities", percentAllocation: 3, description: "Community outings, recreation" },
      { name: "Emergency Reserve", percentAllocation: 4, description: "Unexpected repairs, staffing gaps" },
    ],
  },
  "icf": {
    id: "icf",
    label: "ICF Facility",
    description: "Intermediate Care Facility with clinical staffing",
    categories: [
      { name: "Clinical Staffing", percentAllocation: 50, description: "Nurses, QIDPs, therapists" },
      { name: "Direct Care Staffing", percentAllocation: 15, description: "DSPs, aides" },
      { name: "Facility Operations", percentAllocation: 10, description: "Utilities, maintenance, safety" },
      { name: "Medical Supplies", percentAllocation: 5, description: "Equipment, consumables" },
      { name: "Food & Nutrition", percentAllocation: 6, description: "Dietary, meal prep" },
      { name: "Insurance & Compliance", percentAllocation: 5, description: "Malpractice, licensing, surveys" },
      { name: "Training", percentAllocation: 3, description: "Clinical CEUs, certifications" },
      { name: "Administration", percentAllocation: 4, description: "Billing, IT, office" },
      { name: "Emergency Reserve", percentAllocation: 2, description: "Contingency fund" },
    ],
  },
  "agency-nonmed": {
    id: "agency-nonmed",
    label: "Non-Medical Agency",
    description: "Community-based support services",
    categories: [
      { name: "Staffing & Payroll", percentAllocation: 60, description: "DSPs, job coaches" },
      { name: "Transportation", percentAllocation: 10, description: "Mileage, fleet costs" },
      { name: "Office & Admin", percentAllocation: 8, description: "Rent, software, supplies" },
      { name: "Insurance", percentAllocation: 6, description: "Liability, auto, workers comp" },
      { name: "Training", percentAllocation: 4, description: "Onboarding, certifications" },
      { name: "Marketing", percentAllocation: 3, description: "Outreach, website" },
      { name: "Technology", percentAllocation: 4, description: "EVV system, phones, tablets" },
      { name: "Emergency Reserve", percentAllocation: 5, description: "Contingency" },
    ],
  },
  "medical-transport": {
    id: "medical-transport",
    label: "NEMT Provider",
    description: "Non-Emergency Medical Transportation",
    categories: [
      { name: "Driver Payroll", percentAllocation: 35, description: "Drivers, dispatch" },
      { name: "Vehicle Costs", percentAllocation: 25, description: "Lease, fuel, maintenance" },
      { name: "Insurance", percentAllocation: 15, description: "Commercial auto, liability" },
      { name: "Technology", percentAllocation: 5, description: "GPS, dispatch software" },
      { name: "Office & Admin", percentAllocation: 8, description: "Billing, scheduling" },
      { name: "Compliance", percentAllocation: 4, description: "Licensing, inspections" },
      { name: "Marketing", percentAllocation: 3, description: "MCO contracts, referrals" },
      { name: "Emergency Reserve", percentAllocation: 5, description: "Vehicle breakdowns" },
    ],
  },
  "general": {
    id: "general",
    label: "General HCBS",
    description: "Standard budget for any HCBS provider",
    categories: [
      { name: "Staffing & Payroll", percentAllocation: 50, description: "All personnel costs" },
      { name: "Facility/Office", percentAllocation: 12, description: "Rent, utilities" },
      { name: "Transportation", percentAllocation: 8, description: "Vehicles, fuel, mileage" },
      { name: "Insurance", percentAllocation: 7, description: "All insurance lines" },
      { name: "Supplies & Equipment", percentAllocation: 5, description: "Operational supplies" },
      { name: "Training", percentAllocation: 4, description: "Staff development" },
      { name: "Technology", percentAllocation: 4, description: "Software, hardware" },
      { name: "Marketing", percentAllocation: 3, description: "Business development" },
      { name: "Professional Services", percentAllocation: 3, description: "Legal, accounting" },
      { name: "Emergency Reserve", percentAllocation: 4, description: "Contingency fund" },
    ],
  },
};

export function getTemplateForProvider(providerType: string): BudgetTemplate {
  return BUDGET_TEMPLATES[providerType] || BUDGET_TEMPLATES["general"];
}
