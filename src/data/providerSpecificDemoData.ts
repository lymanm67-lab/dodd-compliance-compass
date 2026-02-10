// Provider-specific demo data for Sustaining Agency page and Financial Health Dashboard
// Each provider type has tailored financial metrics and checklist data reflecting their operations

import type { ProviderTypeId, ServiceProviderTypeId } from "@/constants/providerTypes";

export interface ProviderDemoMetrics {
  currentCash: number;
  monthlyExpenses: number;
  accountsReceivable: number;
  monthlyRevenue: number;
  denialRate: number;
  description: string;
}

// Provider-specific demo financial metrics - reflecting realistic Ohio agency scenarios
export const PROVIDER_DEMO_METRICS: Record<ServiceProviderTypeId, ProviderDemoMetrics> = {
  // ICF (large 24/7 facility) - highest revenue/expenses
  "icf": {
    currentCash: 285000,
    monthlyExpenses: 195000,
    accountsReceivable: 320000,
    monthlyRevenue: 245000,
    denialRate: 2.8,
    description: "16-bed ICF with 24/7 nursing and active treatment program",
  },
  // Group Home - mid-size residential
  "group-home": {
    currentCash: 68000,
    monthlyExpenses: 42000,
    accountsReceivable: 78000,
    monthlyRevenue: 58000,
    denialRate: 4.5,
    description: "8-bed Group Home with day/evening DSP coverage",
  },
  // Shared Living - lower overhead, host family payments
  "shared-living": {
    currentCash: 32000,
    monthlyExpenses: 18000,
    accountsReceivable: 28000,
    monthlyRevenue: 24000,
    denialRate: 3.2,
    description: "6 host homes serving 8 individuals across Central Ohio",
  },
  // Independent Provider - solo operator
  "independent": {
    currentCash: 8500,
    monthlyExpenses: 4200,
    accountsReceivable: 6800,
    monthlyRevenue: 5500,
    denialRate: 5.8,
    description: "Independent provider serving 3 individuals (HPC, SE)",
  },
  // Agency Provider - medium staffing organization
  "agency-nonmed": {
    currentCash: 48000,
    monthlyExpenses: 32000,
    accountsReceivable: 67000,
    monthlyRevenue: 45000,
    denialRate: 4.2,
    description: "Agency with 12 DSPs providing HPC and community services",
  },
  // Home Health - clinical staff, higher rates
  "home-health": {
    currentCash: 125000,
    monthlyExpenses: 85000,
    accountsReceivable: 145000,
    monthlyRevenue: 112000,
    denialRate: 6.1,
    description: "Home Health agency with RNs, LPNs, and home health aides",
  },
  // Youth Housing - mid-size with specialized requirements
  "youth-housing": {
    currentCash: 72000,
    monthlyExpenses: 48000,
    accountsReceivable: 85000,
    monthlyRevenue: 62000,
    denialRate: 3.8,
    description: "QRTP serving 10 youth with trauma-informed staff",
  },
  // Money Manager - low overhead, fee-based
  "money-manager": {
    currentCash: 18500,
    monthlyExpenses: 8500,
    accountsReceivable: 12000,
    monthlyRevenue: 11500,
    denialRate: 1.5,
    description: "Rep Payee serving 42 beneficiaries across 3 counties",
  },
  // Medical Transportation - vehicle/driver costs
  "medical-transport": {
    currentCash: 45000,
    monthlyExpenses: 28000,
    accountsReceivable: 52000,
    monthlyRevenue: 38000,
    denialRate: 7.2,
    description: "NEMT fleet of 6 vehicles including 2 wheelchair-accessible",
  },
  // Adult Day Services - program-based
  "adult-day": {
    currentCash: 55000,
    monthlyExpenses: 38000,
    accountsReceivable: 62000,
    monthlyRevenue: 48000,
    denialRate: 4.8,
    description: "Adult Day program serving 25 participants daily",
  },
  "vocational-hab": {
    currentCash: 42000,
    monthlyExpenses: 30000,
    accountsReceivable: 48000,
    monthlyRevenue: 40000,
    denialRate: 5.2,
    description: "Vocational Habilitation program serving 20 participants with pre-employment training",
  },
};

// Provider-specific demo checklist items - reflecting typical compliance state
export const PROVIDER_DEMO_CHECKLIST: Record<ServiceProviderTypeId, string[]> = {
  "icf": [
    "daily-1", "daily-2", "daily-3", "daily-4", "daily-5", "daily-6",
    "weekly-1", "weekly-2", "weekly-3", "weekly-4", "weekly-5", "weekly-6",
    "monthly-1", "monthly-2", "monthly-3", "monthly-4", "monthly-5", "monthly-6",
    "quarterly-1", "quarterly-2", "quarterly-3", "quarterly-5",
    "annual-1", "annual-2", "annual-3", "annual-4", "annual-5"
  ],
  "group-home": [
    "daily-1", "daily-2", "daily-3", "daily-5",
    "weekly-1", "weekly-2", "weekly-5", "weekly-6",
    "monthly-1", "monthly-3", "monthly-4", "monthly-5",
    "quarterly-1", "quarterly-3", "quarterly-5",
    "annual-2", "annual-3", "annual-7"
  ],
  "shared-living": [
    "daily-1", "daily-2", "daily-5",
    "weekly-1", "weekly-2", "weekly-4",
    "monthly-1", "monthly-3", "monthly-5",
    "quarterly-1", "quarterly-5",
    "annual-2", "annual-3"
  ],
  "independent": [
    "daily-1", "daily-2", "daily-5",
    "weekly-1", "weekly-5",
    "monthly-1", "monthly-5",
    "quarterly-5",
    "annual-2"
  ],
  "agency-nonmed": [
    "daily-1", "daily-2", "daily-5",
    "weekly-1", "weekly-2", "weekly-5",
    "monthly-1", "monthly-3", "monthly-5",
    "quarterly-1", "quarterly-5",
    "annual-2", "annual-3", "annual-7"
  ],
  "home-health": [
    "daily-1", "daily-2", "daily-3", "daily-4",
    "weekly-1", "weekly-2", "weekly-3", "weekly-5",
    "monthly-1", "monthly-2", "monthly-3", "monthly-5",
    "quarterly-1", "quarterly-2", "quarterly-5",
    "annual-1", "annual-2", "annual-4"
  ],
  "youth-housing": [
    "daily-1", "daily-2", "daily-3", "daily-4", "daily-5",
    "weekly-1", "weekly-2", "weekly-3", "weekly-5", "weekly-6",
    "monthly-1", "monthly-3", "monthly-4", "monthly-5", "monthly-7",
    "quarterly-1", "quarterly-3", "quarterly-5", "quarterly-6",
    "annual-1", "annual-2", "annual-3", "annual-4"
  ],
  "money-manager": [
    "daily-5",
    "weekly-1", "weekly-5",
    "monthly-1", "monthly-2", "monthly-5",
    "quarterly-1", "quarterly-5",
    "annual-2", "annual-4"
  ],
  "medical-transport": [
    "daily-1", "daily-5", "daily-6",
    "weekly-1", "weekly-5",
    "monthly-1", "monthly-5",
    "quarterly-5", "quarterly-7",
    "annual-4", "annual-7"
  ],
  "adult-day": [
    "daily-1", "daily-2", "daily-5", "daily-6",
    "weekly-1", "weekly-2", "weekly-5",
    "monthly-1", "monthly-3", "monthly-4", "monthly-5",
    "quarterly-1", "quarterly-3", "quarterly-5",
    "annual-2", "annual-3", "annual-5"
  ],
  "vocational-hab": [
    "daily-1", "daily-2", "daily-5",
    "weekly-1", "weekly-2", "weekly-5",
    "monthly-1", "monthly-3", "monthly-5",
    "quarterly-1", "quarterly-5",
    "annual-2", "annual-3"
  ],
};

// Provider-specific demo assessment answers (scores 0-3 for each question)
export const PROVIDER_DEMO_ASSESSMENT: Record<ServiceProviderTypeId, Record<string, number>> = {
  "icf": {
    "icf-1": 3, "icf-2": 3, "icf-3": 3, "icf-4": 2, "icf-5": 3,
    "icf-6": 2, "icf-7": 3, "icf-8": 3, "icf-9": 2, "icf-10": 2
  },
  "group-home": {
    "gh-1": 3, "gh-2": 2, "gh-3": 2, "gh-4": 3, "gh-5": 3,
    "gh-6": 2, "gh-7": 2, "gh-8": 3, "gh-9": 2, "gh-10": 2
  },
  "shared-living": {
    "sl-1": 3, "sl-2": 2, "sl-3": 2, "sl-4": 3, "sl-5": 2,
    "sl-6": 2, "sl-7": 2, "sl-8": 3, "sl-9": 2, "sl-10": 2
  },
  "independent": {
    "ip-1": 3, "ip-2": 2, "ip-3": 3, "ip-4": 3, "ip-5": 1,
    "ip-6": 2, "ip-7": 2, "ip-8": 3, "ip-9": 2, "ip-10": 1
  },
  "agency-nonmed": {
    "ap-1": 3, "ap-2": 2, "ap-3": 2, "ap-4": 3, "ap-5": 2,
    "ap-6": 2, "ap-7": 2, "ap-8": 2, "ap-9": 2, "ap-10": 2
  },
  "home-health": {
    "hh-1": 3, "hh-2": 2, "hh-3": 3, "hh-4": 3, "hh-5": 2,
    "hh-6": 3, "hh-7": 2, "hh-8": 2, "hh-9": 2, "hh-10": 3
  },
  "youth-housing": {
    "yh-1": 3, "yh-2": 3, "yh-3": 2, "yh-4": 2, "yh-5": 3,
    "yh-6": 3, "yh-7": 2, "yh-8": 3, "yh-9": 2, "yh-10": 3
  },
  "money-manager": {
    "mm-1": 3, "mm-2": 3, "mm-3": 3, "mm-4": 3, "mm-5": 2,
    "mm-6": 3, "mm-7": 2, "mm-8": 2, "mm-9": 3, "mm-10": 2
  },
  "medical-transport": {
    "nemt-1": 3, "nemt-2": 3, "nemt-3": 2, "nemt-4": 2, "nemt-5": 2,
    "nemt-6": 2, "nemt-7": 3, "nemt-8": 2, "nemt-9": 2, "nemt-10": 1
  },
  "adult-day": {
    "ads-1": 3, "ads-2": 2, "ads-3": 3, "ads-4": 3, "ads-5": 2,
    "ads-6": 3, "ads-7": 2, "ads-8": 2, "ads-9": 2, "ads-10": 2
  },
  "vocational-hab": {
    "vh-1": 3, "vh-2": 2, "vh-3": 3, "vh-4": 2, "vh-5": 2,
    "vh-6": 3, "vh-7": 2, "vh-8": 2, "vh-9": 2, "vh-10": 3
  },
};

// Generic/fallback demo data when no provider selected
export const GENERIC_DEMO_METRICS: ProviderDemoMetrics = {
  currentCash: 48000,
  monthlyExpenses: 32000,
  accountsReceivable: 67000,
  monthlyRevenue: 45000,
  denialRate: 4.2,
  description: "Sample Ohio DD provider agency",
};

export const GENERIC_DEMO_CHECKLIST = [
  "daily-1", "daily-2", "daily-5",
  "weekly-1", "weekly-2", "weekly-5",
  "monthly-1", "monthly-3", "monthly-5",
  "quarterly-1", "quarterly-5",
  "annual-2", "annual-3", "annual-7"
];

export const GENERIC_DEMO_ASSESSMENT: Record<string, number> = {
  q1: 2, q2: 3, q3: 2, q4: 2, q5: 3,
  q6: 2, q7: 2, q8: 1, q9: 2, q10: 2
};

// Helper function to get demo metrics for a provider
export function getDemoMetricsForProvider(providerId: ProviderTypeId | null): ProviderDemoMetrics {
  if (!providerId) return GENERIC_DEMO_METRICS;
  return PROVIDER_DEMO_METRICS[providerId] || GENERIC_DEMO_METRICS;
}

// Helper function to get demo checklist for a provider
export function getDemoChecklistForProvider(providerId: ProviderTypeId | null): string[] {
  if (!providerId) return GENERIC_DEMO_CHECKLIST;
  return PROVIDER_DEMO_CHECKLIST[providerId] || GENERIC_DEMO_CHECKLIST;
}

// Helper function to get demo assessment answers for a provider
export function getDemoAssessmentForProvider(providerId: ProviderTypeId | null): Record<string, number> {
  if (!providerId) return GENERIC_DEMO_ASSESSMENT;
  return PROVIDER_DEMO_ASSESSMENT[providerId] || GENERIC_DEMO_ASSESSMENT;
}
