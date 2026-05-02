/**
 * DODD Service Catalog — standard Ohio DODD waiver service lines.
 *
 * Stored as the canonical list. Users can also add custom services via the
 * Service Builder; both are persisted in localStorage under `focusos:service_lines`.
 */

export interface DoddService {
  code: string;
  label: string;
  shortLabel: string;
  description: string;
  /** Common HCPCS / billing code (informational) */
  billingCode?: string;
}

export const DODD_SERVICES: DoddService[] = [
  {
    code: "HPC",
    label: "Homemaker / Personal Care (HPC)",
    shortLabel: "HPC",
    description: "Hands-on assistance with ADLs, meal prep, and household tasks.",
    billingCode: "T1019",
  },
  {
    code: "NMT",
    label: "Non-Medical Transportation (NMT)",
    shortLabel: "NMT",
    description: "Transportation to community activities, work, and appointments.",
    billingCode: "T2003",
  },
  {
    code: "ADS",
    label: "Adult Day Support (ADS)",
    shortLabel: "ADS",
    description: "Structured day-program services in a non-residential setting.",
    billingCode: "T2021",
  },
  {
    code: "VOCHAB",
    label: "Vocational Habilitation (VocHab)",
    shortLabel: "VocHab",
    description: "Work-readiness, job-skills training, and supported employment prep.",
    billingCode: "T2015",
  },
  {
    code: "CPS",
    label: "Career Planning Services",
    shortLabel: "Career Planning",
    description: "Person-centered career discovery and employment planning.",
    billingCode: "T2019",
  },
  {
    code: "IO_SHARED_LIVING",
    label: "Shared Living / Host Home",
    shortLabel: "Shared Living",
    description: "Residential support in a provider's family home.",
    billingCode: "T2033",
  },
  {
    code: "RESPITE",
    label: "Respite Care",
    shortLabel: "Respite",
    description: "Short-term relief care for primary caregivers.",
    billingCode: "T1005",
  },
  {
    code: "HOMEMAKER",
    label: "Homemaker (Standalone)",
    shortLabel: "Homemaker",
    description: "Household management without personal care.",
    billingCode: "S5130",
  },
  {
    code: "REMOTE_SUPPORT",
    label: "Remote Support / Tech-First",
    shortLabel: "Remote Support",
    description: "Sensor + on-call provider monitoring as a service.",
    billingCode: "T2025",
  },
  {
    code: "PARTICIPANT_DIRECTED",
    label: "Participant-Directed Goods & Services",
    shortLabel: "PDGS",
    description: "Participant-managed goods, services, and supports.",
    billingCode: "T2025",
  },
  {
    code: "HOME_HEALTH_RN",
    label: "Home Health Nursing (RN/LPN)",
    shortLabel: "Home Health",
    description: "Skilled nursing visits in the home.",
    billingCode: "G0299",
  },
  {
    code: "BEHAVIORAL_SUPPORT",
    label: "Behavioral Support",
    shortLabel: "Behavioral",
    description: "Behavioral assessments and intervention plans.",
    billingCode: "H2014",
  },
];
