import { StateConfig } from "./index";

export const ohioConfig: StateConfig = {
  code: "OH",
  name: "Ohio",
  status: "active",
  regulatoryBody: "Ohio Department of Developmental Disabilities",
  regulatoryAcronym: "DODD",
  adminCodePrefix: "OAC",
  adminCodeName: "Ohio Administrative Code",
  medicaidAgency: "Ohio Department of Medicaid (ODM)",
  features: [
    "DODD Compliance",
    "EVV Integration", 
    "MCO Billing",
    "Staff Certifications",
    "Provider Types (10)",
    "Regulatory Monitoring"
  ],
  similarityToOhio: 100,
  notes: "Primary market - Full feature support"
};
