import { LucideIcon, Building2, Home, Users, User, Briefcase, Heart, School, Wallet, Car, Sun, ClipboardList, Clock, Shield, Target, Bell, MapPin, FileText, DollarSign, Truck, Calendar, UserCheck, HeartHandshake, Stethoscope, Receipt, BarChart3, Compass, Focus } from "lucide-react";
import type { ProviderTypeId, ServiceProviderTypeId } from "@/constants/providerTypes";

export interface OnboardingStepConfig {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

// Common steps used across all provider types
const COMMON_STEPS = {
  agency_info: {
    id: "agency_info",
    title: "Organization Info",
    description: "Basic information about your organization",
    icon: Building2,
  },
  invite_team: {
    id: "invite_team",
    title: "Invite Your Team",
    description: "Add users by tier (Pro, Agency, Enterprise)",
    icon: Users,
  },
  notifications: {
    id: "notifications",
    title: "Notifications",
    description: "Configure compliance alerts and reminders",
    icon: Bell,
  },
  goals: {
    id: "goals",
    title: "Goals & Getting Started",
    description: "Set your compliance priorities",
    icon: Target,
  },
} as const;

// Provider-specific step definitions
const PROVIDER_SPECIFIC_STEPS = {
  // ICF-specific
  facility_setup: {
    id: "facility_setup",
    title: "Facility Setup",
    description: "Configure beds, licensing, and location",
    icon: Building2,
  },
  staffing_ratios: {
    id: "staffing_ratios",
    title: "Staffing & Licensing",
    description: "Nurse staffing ratios and certifications",
    icon: UserCheck,
  },
  compliance_calendar: {
    id: "compliance_calendar",
    title: "Compliance Calendar",
    description: "Set up survey and inspection reminders",
    icon: Calendar,
  },
  
  // Group Home specific
  home_setup: {
    id: "home_setup",
    title: "Home Setup",
    description: "Configure beds and home details",
    icon: Home,
  },
  evv_setup: {
    id: "evv_setup",
    title: "EVV Configuration",
    description: "Electronic Visit Verification setup",
    icon: Clock,
  },
  staff_scheduling: {
    id: "staff_scheduling",
    title: "Staff Scheduling",
    description: "Configure shifts and scheduling preferences",
    icon: Users,
  },
  
  // Shared Living specific
  host_family: {
    id: "host_family",
    title: "Host Family Info",
    description: "Configure host family details and requirements",
    icon: HeartHandshake,
  },
  backup_care: {
    id: "backup_care",
    title: "Backup Care Planning",
    description: "Set up backup provider arrangements",
    icon: Shield,
  },
  
  // Independent Provider specific
  self_employment: {
    id: "self_employment",
    title: "Self-Employment Setup",
    description: "Tax ID, service rates, and billing",
    icon: User,
  },
  service_areas: {
    id: "service_areas",
    title: "Service Areas",
    description: "Define your geographic coverage",
    icon: MapPin,
  },
  
  // Agency Provider specific
  caregiver_credentialing: {
    id: "caregiver_credentialing",
    title: "Caregiver Credentials",
    description: "Set up staff certification tracking",
    icon: ClipboardList,
  },
  service_types: {
    id: "service_types",
    title: "Service Types",
    description: "Configure services you provide",
    icon: Briefcase,
  },
  
  // Home Health specific
  mco_enrollment: {
    id: "mco_enrollment",
    title: "MCO Enrollment",
    description: "Managed Care Organization setup",
    icon: Stethoscope,
  },
  poc_documentation: {
    id: "poc_documentation",
    title: "Plan of Care Setup",
    description: "Configure POC documentation workflow",
    icon: FileText,
  },
  
  // Youth Housing specific
  pcsa_relationships: {
    id: "pcsa_relationships",
    title: "PCSA Relationships",
    description: "Configure county agency partnerships",
    icon: Users,
  },
  referral_tracking: {
    id: "referral_tracking",
    title: "Referral Tracking",
    description: "Set up referral and placement workflow",
    icon: ClipboardList,
  },
  outcomes_setup: {
    id: "outcomes_setup",
    title: "Outcomes Tracking",
    description: "Configure success metrics tracking",
    icon: BarChart3,
  },
  
  // Money Manager specific
  beneficiary_setup: {
    id: "beneficiary_setup",
    title: "Beneficiary Management",
    description: "Configure client portfolio settings",
    icon: Wallet,
  },
  billing_cycles: {
    id: "billing_cycles",
    title: "Billing Cycles",
    description: "Set up monthly billing workflow",
    icon: Receipt,
  },
  
  // NEMT specific
  fleet_info: {
    id: "fleet_info",
    title: "Fleet Information",
    description: "Configure vehicles and drivers",
    icon: Truck,
  },
  routing_setup: {
    id: "routing_setup",
    title: "Service Area & Routing",
    description: "Define coverage areas",
    icon: MapPin,
  },
  medicaid_billing: {
    id: "medicaid_billing",
    title: "Medicaid Billing",
    description: "Set up trip billing configuration",
    icon: DollarSign,
  },
  
  // Adult Day specific
  program_setup: {
    id: "program_setup",
    title: "Program Setup",
    description: "Configure capacity and operating hours",
    icon: Sun,
  },
  transportation_config: {
    id: "transportation_config",
    title: "Transportation",
    description: "Set up participant transportation",
    icon: Car,
  },
  daily_programming: {
    id: "daily_programming",
    title: "Daily Programming",
    description: "Configure activity schedules",
    icon: Calendar,
  },
} as const;

// Consultant-specific steps
const CONSULTANT_STEPS = {
  practice_info: {
    id: "practice_info",
    title: "Practice Info",
    description: "Your consulting firm and specialties",
    icon: Briefcase,
  },
  consulting_focus: {
    id: "consulting_focus",
    title: "Consulting Focus",
    description: "Engagement types and growth goals",
    icon: Compass,
  },
} as const;

// Step sequences per provider type
export const ONBOARDING_FLOWS: Record<ServiceProviderTypeId, OnboardingStepConfig[]> = {
  "icf": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.facility_setup,
    PROVIDER_SPECIFIC_STEPS.staffing_ratios,
    PROVIDER_SPECIFIC_STEPS.compliance_calendar,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "group-home": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.home_setup,
    PROVIDER_SPECIFIC_STEPS.evv_setup,
    PROVIDER_SPECIFIC_STEPS.staff_scheduling,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "shared-living": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.host_family,
    PROVIDER_SPECIFIC_STEPS.backup_care,
    PROVIDER_SPECIFIC_STEPS.evv_setup,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "independent": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.self_employment,
    PROVIDER_SPECIFIC_STEPS.service_areas,
    PROVIDER_SPECIFIC_STEPS.evv_setup,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "agency-nonmed": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.caregiver_credentialing,
    PROVIDER_SPECIFIC_STEPS.service_types,
    PROVIDER_SPECIFIC_STEPS.staff_scheduling,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "home-health": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.mco_enrollment,
    PROVIDER_SPECIFIC_STEPS.evv_setup,
    PROVIDER_SPECIFIC_STEPS.poc_documentation,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "youth-housing": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.pcsa_relationships,
    PROVIDER_SPECIFIC_STEPS.referral_tracking,
    PROVIDER_SPECIFIC_STEPS.outcomes_setup,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "money-manager": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.beneficiary_setup,
    PROVIDER_SPECIFIC_STEPS.billing_cycles,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "medical-transport": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.fleet_info,
    PROVIDER_SPECIFIC_STEPS.routing_setup,
    PROVIDER_SPECIFIC_STEPS.medicaid_billing,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "adult-day": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.program_setup,
    PROVIDER_SPECIFIC_STEPS.transportation_config,
    PROVIDER_SPECIFIC_STEPS.daily_programming,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
  "vocational-hab": [
    COMMON_STEPS.agency_info,
    COMMON_STEPS.invite_team,
    PROVIDER_SPECIFIC_STEPS.staffing_ratios,
    PROVIDER_SPECIFIC_STEPS.compliance_calendar,
    COMMON_STEPS.notifications,
    COMMON_STEPS.goals,
  ],
};

// Consultant flow
const CONSULTANT_FLOW: OnboardingStepConfig[] = [
  CONSULTANT_STEPS.practice_info,
  COMMON_STEPS.invite_team,
  COMMON_STEPS.notifications,
  CONSULTANT_STEPS.consulting_focus,
];

// Get steps for a provider type
export function getOnboardingSteps(providerType: ProviderTypeId): OnboardingStepConfig[] {
  if (providerType === "consultant") {
    return CONSULTANT_FLOW;
  }
  return ONBOARDING_FLOWS[providerType] || ONBOARDING_FLOWS["agency-nonmed"];
}

// Get the total number of steps including provider selection
export function getTotalSteps(providerType: ProviderTypeId): number {
  return getOnboardingSteps(providerType).length + 1; // +1 for provider selection step
}
