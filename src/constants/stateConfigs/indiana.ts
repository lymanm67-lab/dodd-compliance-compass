import { StateConfig } from "./index";

export const indianaConfig: StateConfig = {
  code: "IN",
  name: "Indiana",
  status: "coming_soon",
  launchDate: "Q3 2026",
  waitlistCount: 38,
  regulatoryBody: "Indiana Division of Disability and Rehabilitative Services",
  regulatoryAcronym: "DDRS",
  adminCodePrefix: "IAC",
  adminCodeName: "Indiana Administrative Code",
  medicaidAgency: "Indiana Family and Social Services Administration (FSSA)",
  features: [
    "DDRS Compliance",
    "EVV Integration",
    "FSSA Billing",
    "Staff Certifications"
  ],
  similarityToOhio: 85,
  notes: "Highest regulatory alignment - Similar waiver structures (CIH, FSW, A&D)"
};

// Indiana-specific terminology mappings (OAC → IAC)
export const INDIANA_TERMINOLOGY_MAP = {
  // Regulatory bodies
  "DODD": "DDRS",
  "Ohio Department of Developmental Disabilities": "Division of Disability and Rehabilitative Services",
  "ODM": "FSSA/OMPP",
  "Ohio Department of Medicaid": "Office of Medicaid Policy and Planning",
  
  // Administrative codes
  "OAC": "IAC",
  "Ohio Administrative Code": "Indiana Administrative Code",
  
  // Waiver programs
  "IO Waiver": "CIH Waiver",
  "Individual Options": "Community Integration and Habilitation",
  "Level One Waiver": "FSW",
  "SELF Waiver": "A&D Waiver",
  
  // Provider types
  "County Board of DD": "Area Agency on Aging",
  "Service Coordinator": "Case Manager",
  
  // Certifications
  "DODD Provider Certification": "DDRS Provider Enrollment",
  "Ohio Provider ID": "Indiana Provider ID",
};

// Indiana-specific OAC to IAC rule mappings
export const INDIANA_RULE_MAPPINGS = {
  // Provider certification
  "OAC 5123:2-2": "460 IAC 6",
  
  // Service documentation
  "OAC 5123:2-9": "460 IAC 7",
  
  // Background checks
  "OAC 5123:2-3": "460 IAC 1.2",
  
  // Rights and dignity
  "OAC 5123:2-1": "460 IAC 6-3",
};
