import { StateConfig } from "./index";

export const michiganConfig: StateConfig = {
  code: "MI",
  name: "Michigan",
  status: "coming_soon",
  launchDate: "Q4 2026",
  waitlistCount: 31,
  regulatoryBody: "Michigan Department of Health and Human Services",
  regulatoryAcronym: "MDHHS",
  adminCodePrefix: "MAC",
  adminCodeName: "Michigan Administrative Code",
  medicaidAgency: "Michigan Department of Health and Human Services (MDHHS)",
  features: [
    "MDHHS Compliance",
    "EVV Integration",
    "CHAMPS Billing",
    "Staff Certifications"
  ],
  similarityToOhio: 75,
  notes: "HCBS transition alignment - HSW and CWP waivers"
};
