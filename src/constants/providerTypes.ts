import { 
  Building2, 
  Home, 
  Users, 
  User, 
  Briefcase, 
  Heart, 
  School, 
  Wallet, 
  Car, 
  Sun,
  Hammer,
  LucideIcon 
} from "lucide-react";

/** All provider type IDs including consultant */
export type ProviderTypeId = 
  | ServiceProviderTypeId
  | "consultant";

/** Service provider types (excludes consultant) — used for data records that only apply to service providers */
export type ServiceProviderTypeId = 
  | "icf" 
  | "group-home" 
  | "shared-living" 
  | "independent" 
  | "agency-nonmed"
  | "home-health"
  | "youth-housing"
  | "money-manager"
  | "medical-transport"
  | "adult-day"
  | "vocational-hab";

export interface ProviderTypeConfig {
  id: ProviderTypeId;
  label: string;
  shortLabel: string;
  // Tailwind classes
  color: string;
  bgColor: string;
  borderColor: string;
  // HSL values for custom styling (charts, gradients)
  hsl: string;
  hslLight: string;
  icon: LucideIcon;
  category: "core-dd" | "dd-support" | "complementary" | "professional";
  ttsDescription: string;
}

// Canonical provider type definitions with consistent colors
export const PROVIDER_TYPE_CONFIG: Record<ProviderTypeId, ProviderTypeConfig> = {
  "icf": {
    id: "icf",
    label: "Intermediate Care Facility (ICF)",
    shortLabel: "ICF",
    color: "text-green-600",
    bgColor: "bg-green-100",
    borderColor: "border-green-500",
    hsl: "hsl(142, 71%, 45%)",
    hslLight: "hsl(142, 71%, 90%)",
    icon: Building2,
    category: "core-dd",
    ttsDescription: "Intermediate Care Facilities, or ICFs, provide 24-hour residential care for individuals with intellectual disabilities.",
  },
  "group-home": {
    id: "group-home",
    label: "Group Home",
    shortLabel: "Group Home",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    borderColor: "border-blue-500",
    hsl: "hsl(221, 83%, 53%)",
    hslLight: "hsl(221, 83%, 90%)",
    icon: Home,
    category: "core-dd",
    ttsDescription: "Group Homes provide residential services for up to 8 individuals in a home-like setting.",
  },
  "shared-living": {
    id: "shared-living",
    label: "Shared Living",
    shortLabel: "Shared Living",
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    borderColor: "border-orange-500",
    hsl: "hsl(25, 95%, 53%)",
    hslLight: "hsl(25, 95%, 90%)",
    icon: Users,
    category: "core-dd",
    ttsDescription: "Shared Living involves individuals living with certified caregivers in their own homes.",
  },
  "independent": {
    id: "independent",
    label: "Independent Provider",
    shortLabel: "Independent",
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    borderColor: "border-purple-500",
    hsl: "hsl(271, 81%, 56%)",
    hslLight: "hsl(271, 81%, 90%)",
    icon: User,
    category: "dd-support",
    ttsDescription: "Independent Providers deliver services directly to individuals without agency oversight.",
  },
  "agency-nonmed": {
    id: "agency-nonmed",
    label: "Agency Provider (Non-Medical)",
    shortLabel: "Agency",
    color: "text-pink-600",
    bgColor: "bg-pink-100",
    borderColor: "border-pink-500",
    hsl: "hsl(330, 81%, 60%)",
    hslLight: "hsl(330, 81%, 90%)",
    icon: Briefcase,
    category: "dd-support",
    ttsDescription: "Agency Providers employ staff to deliver non-medical services like supported employment.",
  },
  "home-health": {
    id: "home-health",
    label: "Home Health & Home Care",
    shortLabel: "Home Health",
    color: "text-red-600",
    bgColor: "bg-red-100",
    borderColor: "border-red-500",
    hsl: "hsl(0, 84%, 60%)",
    hslLight: "hsl(0, 84%, 90%)",
    icon: Heart,
    category: "complementary",
    ttsDescription: "Home Health agencies provide skilled nursing and therapy services.",
  },
  "youth-housing": {
    id: "youth-housing",
    label: "Youth Housing (QRTP)",
    shortLabel: "Youth Housing",
    color: "text-teal-600",
    bgColor: "bg-teal-100",
    borderColor: "border-teal-500",
    hsl: "hsl(175, 77%, 40%)",
    hslLight: "hsl(175, 77%, 90%)",
    icon: School,
    category: "dd-support",
    ttsDescription: "Qualified Residential Treatment Programs serve youth in foster care who need intensive therapeutic support.",
  },
  "money-manager": {
    id: "money-manager",
    label: "Money Manager",
    shortLabel: "Money Manager",
    color: "text-amber-600",
    bgColor: "bg-amber-100",
    borderColor: "border-amber-500",
    hsl: "hsl(38, 92%, 50%)",
    hslLight: "hsl(38, 92%, 90%)",
    icon: Wallet,
    category: "complementary",
    ttsDescription: "Money Managers help individuals with disabilities manage their finances.",
  },
  "medical-transport": {
    id: "medical-transport",
    label: "Medical Transportation (NEMT)",
    shortLabel: "NEMT",
    color: "text-slate-600",
    bgColor: "bg-slate-100",
    borderColor: "border-slate-500",
    hsl: "hsl(215, 16%, 47%)",
    hslLight: "hsl(215, 16%, 90%)",
    icon: Car,
    category: "complementary",
    ttsDescription: "Non-Emergency Medical Transportation providers transport Medicaid members to appointments.",
  },
  "adult-day": {
    id: "adult-day",
    label: "Adult Day Services",
    shortLabel: "Adult Day",
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    borderColor: "border-yellow-500",
    hsl: "hsl(48, 96%, 53%)",
    hslLight: "hsl(48, 96%, 90%)",
    icon: Sun,
    category: "complementary",
    ttsDescription: "Adult Day Services provide structured daytime programming including socialization and skill building.",
  },
  "vocational-hab": {
    id: "vocational-hab",
    label: "Vocational Habilitation",
    shortLabel: "Voc Hab",
    color: "text-indigo-600",
    bgColor: "bg-indigo-100",
    borderColor: "border-indigo-500",
    hsl: "hsl(239, 84%, 67%)",
    hslLight: "hsl(239, 84%, 90%)",
    icon: Hammer,
    category: "dd-support",
    ttsDescription: "Vocational Habilitation providers deliver pre-employment training, work readiness skills, and supported employment services to individuals with developmental disabilities.",
  },
  "consultant": {
    id: "consultant",
    label: "Consultant",
    shortLabel: "Consultant",
    color: "text-cyan-600",
    bgColor: "bg-cyan-100",
    borderColor: "border-cyan-500",
    hsl: "hsl(185, 72%, 45%)",
    hslLight: "hsl(185, 72%, 90%)",
    icon: Briefcase,
    category: "professional",
    ttsDescription: "Consultants advise and support multiple provider types with compliance, operations, and business development across the HCBS ecosystem.",
  },
};

// Array version for iteration
export const PROVIDER_TYPES_LIST = Object.values(PROVIDER_TYPE_CONFIG);

// Category groupings
export const PROVIDER_CATEGORIES = {
  "core-dd": {
    label: "Core DD Residential",
    description: "Primary DODD-certified residential services",
    hsl: "hsl(221, 83%, 53%)",
    providers: ["icf", "group-home", "shared-living"] as ProviderTypeId[],
  },
  "dd-support": {
    label: "DD Support Services", 
    description: "Non-residential DODD support",
    hsl: "hsl(271, 81%, 56%)",
    providers: ["independent", "agency-nonmed", "youth-housing", "vocational-hab"] as ProviderTypeId[],
  },
  "complementary": {
    label: "Complementary HCBS",
    description: "Services that support DD individuals under different funding/licensing",
    hsl: "hsl(38, 92%, 50%)",
    providers: ["home-health", "medical-transport", "adult-day", "money-manager"] as ProviderTypeId[],
  },
  "professional": {
    label: "Professional Services",
    description: "Consultants and advisors serving multiple provider types",
    hsl: "hsl(185, 72%, 45%)",
    providers: ["consultant"] as ProviderTypeId[],
  },
};

// Helper functions
export function getProviderConfig(id: ProviderTypeId): ProviderTypeConfig {
  return PROVIDER_TYPE_CONFIG[id];
}

export function getProviderHsl(id: ProviderTypeId): string {
  return PROVIDER_TYPE_CONFIG[id]?.hsl ?? "hsl(0, 0%, 50%)";
}

export function getProvidersByCategory(category: "core-dd" | "dd-support" | "complementary" | "professional"): ProviderTypeConfig[] {
  return PROVIDER_TYPES_LIST.filter(p => p.category === category);
}
