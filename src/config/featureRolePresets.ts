/**
 * Role-based feature presets for first-time workspace setup.
 *
 * Each preset lists feature keys to ENABLE. When applied, every key in
 * TOGGLEABLE_FEATURES gets explicitly set: keys in the preset → true,
 * everything else → false.
 *
 * "Agency Owner" includes everything (full suite) and is the default.
 */

import {
  Building2, ShieldCheck, HeartHandshake, Briefcase, GraduationCap, Eye,
  Car, Sun, Hammer, Home, Stethoscope, UserRound, type LucideIcon,
} from "lucide-react";
import { TOGGLEABLE_FEATURES } from "./toggleableFeatures";

export interface RolePreset {
  id: string;
  label: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  /** Tailwind gradient classes for the card accent */
  gradient: string;
  /** Feature keys to enable. If undefined → enable everything (full suite). */
  enabledKeys?: string[];
}

export const ROLE_PRESETS: RolePreset[] = [
  {
    id: "owner",
    label: "Agency Owner / Executive",
    tagline: "I run the whole show",
    description: "Everything turned on — full visibility into compliance, billing, HR, finance, and growth.",
    icon: Building2,
    gradient: "from-indigo-500 to-purple-500",
    // undefined = full suite
  },
  {
    id: "qa_lead",
    label: "QA Lead / Compliance",
    tagline: "I keep us audit-ready",
    description: "Focused on compliance, audits, incident reporting, and documentation tools.",
    icon: ShieldCheck,
    gradient: "from-rose-500 to-orange-500",
    enabledKeys: [
      "/learn", "/coach", "/credentials",
      "/operations/forms", "/ehr", "/incident-reporting", "/poc-helper",
      "/certifications", "/compliance", "/digital-labor", "/site-prep",
      "/mock-audit", "/dodd-changes", "/multi-state",
    ],
  },
  {
    id: "dsp",
    label: "Direct Support Professional",
    tagline: "I work directly with individuals",
    description: "Daily-use tools: visit verification, daily logs, scheduling, and incident reporting.",
    icon: HeartHandshake,
    gradient: "from-emerald-500 to-teal-500",
    enabledKeys: [
      "/learn",
      "/operations/forms", "/ehr", "/evv", "/incident-reporting",
      "/scheduling", "/certifications",
    ],
  },
  {
    id: "admin_office",
    label: "Administrator / Office Manager",
    tagline: "I handle billing & operations",
    description: "Billing, payroll, HR, employee records, expenses, and back-office workflows.",
    icon: Briefcase,
    gradient: "from-blue-500 to-cyan-500",
    enabledKeys: [
      "/learn", "/credentials",
      "/operations/forms", "/billing", "/billable-services", "/payroll",
      "/scheduling", "/hr-hub", "/employees", "/expenses",
      "/integrations", "/teams",
    ],
  },
  {
    id: "consultant",
    label: "Consultant / Coach",
    tagline: "I advise multiple agencies",
    description: "Tools for guiding clients through compliance, growth, and assessment.",
    icon: GraduationCap,
    gradient: "from-violet-500 to-fuchsia-500",
    enabledKeys: [
      "/pathway", "/snapshot", "/idea-evaluator", "/agency-startup",
      "/learn", "/coach", "/community", "/training",
      "/compliance", "/digital-labor", "/mock-audit",
      "/present", "/affiliate",
    ],
  },
  // ─── DODD Service-Line Provider Roles ───────────────────────────────
  {
    id: "independent_provider",
    label: "Independent Provider",
    tagline: "Solo provider, no agency",
    description: "Lean toolkit for solo IPs: EVV, daily logs, certifications, and billing essentials.",
    icon: UserRound,
    gradient: "from-amber-500 to-orange-500",
    enabledKeys: [
      "/learn", "/credentials",
      "/operations/forms", "/ehr", "/evv", "/incident-reporting",
      "/scheduling", "/certifications", "/billing", "/billable-services",
      "/expenses",
    ],
  },
  {
    id: "nmt_provider",
    label: "Non-Medical Transportation (NMT)",
    tagline: "I move individuals safely",
    description: "Transportation-focused: EVV, route logs, vehicle certs, billing, and incident reporting.",
    icon: Car,
    gradient: "from-yellow-500 to-amber-500",
    enabledKeys: [
      "/learn", "/credentials",
      "/operations/forms", "/evv", "/incident-reporting",
      "/scheduling", "/certifications", "/billing", "/billable-services",
      "/employees",
    ],
  },
  {
    id: "day_services_provider",
    label: "Adult Day Services (ADS)",
    tagline: "I run a day program",
    description: "Day-program tools: attendance, group activities, ISP tracking, billing, and HR.",
    icon: Sun,
    gradient: "from-orange-500 to-red-500",
    enabledKeys: [
      "/learn", "/credentials",
      "/operations/forms", "/ehr", "/evv", "/incident-reporting",
      "/scheduling", "/certifications", "/billing", "/billable-services",
      "/employees", "/hr-hub", "/site-prep",
    ],
  },
  {
    id: "vochab_provider",
    label: "Vocational Habilitation (VocHab)",
    tagline: "I provide work-readiness services",
    description: "Vocational tracking: ISP outcomes, employer relations, attendance, and waiver billing.",
    icon: Hammer,
    gradient: "from-lime-500 to-green-500",
    enabledKeys: [
      "/learn", "/credentials", "/training",
      "/operations/forms", "/ehr", "/incident-reporting",
      "/scheduling", "/certifications", "/billing", "/billable-services",
      "/employees", "/marketplace",
    ],
  },
  {
    id: "shared_living_provider",
    label: "Shared Living / Host Home",
    tagline: "I provide a home for individuals",
    description: "Residential tools: ISP, daily logs, household docs, MUI, and home-environment compliance.",
    icon: Home,
    gradient: "from-teal-500 to-cyan-500",
    enabledKeys: [
      "/learn", "/credentials",
      "/operations/forms", "/ehr", "/incident-reporting",
      "/certifications", "/billing", "/billable-services",
      "/site-prep", "/compliance",
    ],
  },
  {
    id: "home_health_provider",
    label: "Home Health / Nursing",
    tagline: "I deliver clinical care at home",
    description: "Clinical-grade: OASIS-aware EHR, EVV, certifications, billing, and incident workflow.",
    icon: Stethoscope,
    gradient: "from-sky-500 to-blue-500",
    enabledKeys: [
      "/learn", "/credentials", "/training",
      "/operations/forms", "/ehr", "/evv", "/incident-reporting",
      "/scheduling", "/certifications", "/billing", "/billable-services",
      "/compliance", "/employees",
    ],
  },
  {
    id: "explorer",
    label: "Just Exploring",
    tagline: "I'm checking things out",
    description: "Lean view: snapshot, learn hub, and the basics. You can always turn more on later.",
    icon: Eye,
    gradient: "from-slate-500 to-zinc-500",
    enabledKeys: [
      "/snapshot", "/learn", "/pathway",
    ],
  },
];

/**
 * Build the bulk upsert payload for a given preset and user.
 * Returns one row per toggleable feature with explicit enabled state.
 */
export function buildPresetPayload(presetId: string, userId: string) {
  const preset = ROLE_PRESETS.find((p) => p.id === presetId);
  if (!preset) return [];

  // Owner / undefined = enable everything
  const enabledSet = preset.enabledKeys
    ? new Set(preset.enabledKeys)
    : new Set(TOGGLEABLE_FEATURES.map((f) => f.key));

  return TOGGLEABLE_FEATURES.map((f) => ({
    user_id: userId,
    feature_key: f.key,
    enabled: enabledSet.has(f.key),
  }));
}
