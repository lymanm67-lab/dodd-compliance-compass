import type { ServiceProviderTypeId } from "@/constants/providerTypes";

/** Pre-filled demo scenario for the Knowledge Loss Calculator */
export interface DemoKnowledgeLossConfig {
  providerType: ServiceProviderTypeId;
  staffCount: number;
  turnoverRate: number;
  medianWage: number;
  reworkHoursPerWeek: number;
  onboardingHoursLost: number;
  auditPenaltyCost: number;
}

export const DEMO_KNOWLEDGE_LOSS_CONFIG: DemoKnowledgeLossConfig = {
  providerType: "group-home",
  staffCount: 32,
  turnoverRate: 45,
  medianWage: 18.50,
  reworkHoursPerWeek: 5,
  onboardingHoursLost: 72,
  auditPenaltyCost: 12000,
};

/** Demo salary scanner results — realistic Ohio HCBS data */
export interface DemoSalaryResult {
  role_title: string;
  hourly_low: number;
  hourly_median: number;
  hourly_high: number;
  annual_low: number;
  annual_median: number;
  annual_high: number;
  experience_level: string;
  education_requirement: string;
  certifications: string[];
  skills: string[];
  confidence_score: number;
  source_details: string;
}

export const DEMO_SALARY_RESULTS: Record<ServiceProviderTypeId, DemoSalaryResult[]> = {
  "group-home": [
    { role_title: "Direct Support Professional", hourly_low: 14.50, hourly_median: 17.25, hourly_high: 21.00, annual_low: 30160, annual_median: 35880, annual_high: 43680, experience_level: "entry", education_requirement: "High School Diploma", certifications: ["CPR/First Aid", "DODD DSP"], skills: ["Personal care", "Behavior support", "Documentation"], confidence_score: 0.92, source_details: "BLS OES, Indeed, Ohio JFS" },
    { role_title: "House Manager", hourly_low: 18.00, hourly_median: 22.50, hourly_high: 28.00, annual_low: 37440, annual_median: 46800, annual_high: 58240, experience_level: "mid", education_requirement: "Associate's Degree", certifications: ["DODD Manager Cert", "Med Admin"], skills: ["Staff supervision", "ISP coordination", "Compliance"], confidence_score: 0.88, source_details: "BLS OES, Glassdoor, Ohio JFS" },
    { role_title: "Program Manager", hourly_low: 22.00, hourly_median: 28.00, hourly_high: 35.00, annual_low: 45760, annual_median: 58240, annual_high: 72800, experience_level: "senior", education_requirement: "Bachelor's Degree", certifications: ["DODD Admin Cert"], skills: ["Program development", "Quality assurance", "Budget management"], confidence_score: 0.85, source_details: "BLS OES, Glassdoor" },
    { role_title: "Registered Nurse (RN)", hourly_low: 28.00, hourly_median: 34.50, hourly_high: 42.00, annual_low: 58240, annual_median: 71760, annual_high: 87360, experience_level: "mid", education_requirement: "BSN", certifications: ["RN License", "BLS"], skills: ["Medication management", "Health assessments", "Care planning"], confidence_score: 0.90, source_details: "BLS OES, Indeed" },
    { role_title: "Qualified Intellectual Disability Professional", hourly_low: 24.00, hourly_median: 30.00, hourly_high: 38.00, annual_low: 49920, annual_median: 62400, annual_high: 79040, experience_level: "senior", education_requirement: "Bachelor's + 1yr Experience", certifications: ["QIDP"], skills: ["ISP development", "Interdisciplinary teams", "Regulatory compliance"], confidence_score: 0.82, source_details: "BLS OES, Ohio JFS" },
  ],
  "icf": [
    { role_title: "Direct Support Professional", hourly_low: 15.00, hourly_median: 18.00, hourly_high: 22.50, annual_low: 31200, annual_median: 37440, annual_high: 46800, experience_level: "entry", education_requirement: "High School Diploma", certifications: ["CPR/First Aid", "DODD DSP"], skills: ["ADL assistance", "Documentation", "Behavior support"], confidence_score: 0.91, source_details: "BLS OES, Indeed" },
    { role_title: "Licensed Practical Nurse", hourly_low: 20.00, hourly_median: 24.00, hourly_high: 29.00, annual_low: 41600, annual_median: 49920, annual_high: 60320, experience_level: "mid", education_requirement: "LPN Certificate", certifications: ["LPN License"], skills: ["Med admin", "Vital signs", "Charting"], confidence_score: 0.89, source_details: "BLS OES, Indeed" },
    { role_title: "Facility Administrator", hourly_low: 28.00, hourly_median: 36.00, hourly_high: 48.00, annual_low: 58240, annual_median: 74880, annual_high: 99840, experience_level: "senior", education_requirement: "Bachelor's Degree", certifications: ["NHA", "DODD Admin"], skills: ["Regulatory compliance", "Budgeting", "Staff management"], confidence_score: 0.84, source_details: "BLS OES, Glassdoor" },
    { role_title: "Activities Coordinator", hourly_low: 14.00, hourly_median: 17.50, hourly_high: 21.00, annual_low: 29120, annual_median: 36400, annual_high: 43680, experience_level: "entry", education_requirement: "Associate's Degree", certifications: ["CTRS preferred"], skills: ["Program planning", "Recreation therapy", "Engagement"], confidence_score: 0.80, source_details: "BLS OES, Ohio JFS" },
  ],
  "shared-living": [
    { role_title: "Shared Living Provider", hourly_low: 10.00, hourly_median: 14.50, hourly_high: 18.00, annual_low: 20800, annual_median: 30160, annual_high: 37440, experience_level: "entry", education_requirement: "High School Diploma", certifications: ["DODD Certification", "CPR/First Aid"], skills: ["Personal care", "Home management", "Community integration"], confidence_score: 0.78, source_details: "Ohio JFS, DODD rate sheets" },
    { role_title: "SSA/Case Manager", hourly_low: 18.00, hourly_median: 23.00, hourly_high: 29.00, annual_low: 37440, annual_median: 47840, annual_high: 60320, experience_level: "mid", education_requirement: "Bachelor's Degree", certifications: ["SSA Cert"], skills: ["ISP management", "Provider relations", "Compliance monitoring"], confidence_score: 0.83, source_details: "BLS OES, Ohio JFS" },
  ],
  "independent": [
    { role_title: "Independent Provider (DSP)", hourly_low: 13.00, hourly_median: 16.00, hourly_high: 20.00, annual_low: 27040, annual_median: 33280, annual_high: 41600, experience_level: "entry", education_requirement: "High School Diploma", certifications: ["DODD Independent Provider Cert", "CPR/First Aid"], skills: ["Personal care", "Community access", "Documentation"], confidence_score: 0.85, source_details: "DODD rate sheets, Ohio JFS" },
    { role_title: "Behavioral Support Specialist", hourly_low: 20.00, hourly_median: 26.00, hourly_high: 33.00, annual_low: 41600, annual_median: 54080, annual_high: 68640, experience_level: "mid", education_requirement: "Bachelor's in Psychology", certifications: ["BCBA preferred"], skills: ["Behavior plans", "Data collection", "Crisis intervention"], confidence_score: 0.79, source_details: "BLS OES, Indeed" },
  ],
  "agency-nonmed": [
    { role_title: "Direct Support Professional", hourly_low: 14.00, hourly_median: 17.00, hourly_high: 21.00, annual_low: 29120, annual_median: 35360, annual_high: 43680, experience_level: "entry", education_requirement: "High School Diploma", certifications: ["CPR/First Aid"], skills: ["Community support", "Documentation", "Transportation"], confidence_score: 0.90, source_details: "BLS OES, Indeed" },
    { role_title: "Job Coach", hourly_low: 15.00, hourly_median: 19.00, hourly_high: 24.00, annual_low: 31200, annual_median: 39520, annual_high: 49920, experience_level: "mid", education_requirement: "Associate's Degree", certifications: ["CESP preferred"], skills: ["Supported employment", "Employer relations", "Skills training"], confidence_score: 0.83, source_details: "BLS OES, Ohio JFS" },
    { role_title: "Service Coordinator", hourly_low: 18.00, hourly_median: 23.00, hourly_high: 29.00, annual_low: 37440, annual_median: 47840, annual_high: 60320, experience_level: "mid", education_requirement: "Bachelor's Degree", certifications: [], skills: ["ISP coordination", "Service planning", "Compliance"], confidence_score: 0.86, source_details: "BLS OES, Glassdoor" },
  ],
  "home-health": [
    { role_title: "Home Health Aide", hourly_low: 13.50, hourly_median: 16.50, hourly_high: 20.00, annual_low: 28080, annual_median: 34320, annual_high: 41600, experience_level: "entry", education_requirement: "HHA Certificate", certifications: ["STNA/HHA", "CPR/First Aid"], skills: ["Personal care", "Vital signs", "Home safety"], confidence_score: 0.93, source_details: "BLS OES, Indeed, Ohio JFS" },
    { role_title: "Registered Nurse (Home Health)", hourly_low: 30.00, hourly_median: 36.00, hourly_high: 44.00, annual_low: 62400, annual_median: 74880, annual_high: 91520, experience_level: "mid", education_requirement: "BSN", certifications: ["RN License", "BLS", "OASIS Cert"], skills: ["OASIS assessments", "Care planning", "Patient education"], confidence_score: 0.91, source_details: "BLS OES, Indeed" },
    { role_title: "Physical Therapist", hourly_low: 35.00, hourly_median: 42.00, hourly_high: 52.00, annual_low: 72800, annual_median: 87360, annual_high: 108160, experience_level: "senior", education_requirement: "DPT", certifications: ["PT License"], skills: ["Rehab planning", "Mobility assessment", "Documentation"], confidence_score: 0.88, source_details: "BLS OES, Glassdoor" },
  ],
  "youth-housing": [
    { role_title: "Youth Care Worker", hourly_low: 14.00, hourly_median: 17.50, hourly_high: 22.00, annual_low: 29120, annual_median: 36400, annual_high: 45760, experience_level: "entry", education_requirement: "High School Diploma", certifications: ["CPR/First Aid", "Trauma-Informed Care"], skills: ["Youth engagement", "De-escalation", "Documentation"], confidence_score: 0.85, source_details: "BLS OES, Indeed" },
    { role_title: "Licensed Clinical Therapist", hourly_low: 28.00, hourly_median: 35.00, hourly_high: 45.00, annual_low: 58240, annual_median: 72800, annual_high: 93600, experience_level: "senior", education_requirement: "Master's (LSW/LISW/LPCC)", certifications: ["LISW or LPCC"], skills: ["Trauma therapy", "Family therapy", "Treatment planning"], confidence_score: 0.87, source_details: "BLS OES, Glassdoor" },
  ],
  "money-manager": [
    { role_title: "Representative Payee Specialist", hourly_low: 15.00, hourly_median: 19.00, hourly_high: 24.00, annual_low: 31200, annual_median: 39520, annual_high: 49920, experience_level: "mid", education_requirement: "Associate's Degree", certifications: [], skills: ["Budgeting", "SSA reporting", "Financial literacy"], confidence_score: 0.76, source_details: "BLS OES, Ohio JFS" },
    { role_title: "Financial Coordinator", hourly_low: 18.00, hourly_median: 23.00, hourly_high: 30.00, annual_low: 37440, annual_median: 47840, annual_high: 62400, experience_level: "mid", education_requirement: "Bachelor's in Finance/Accounting", certifications: [], skills: ["ABLE accounts", "Trust management", "Compliance"], confidence_score: 0.74, source_details: "BLS OES, Glassdoor" },
  ],
  "medical-transport": [
    { role_title: "NEMT Driver", hourly_low: 13.00, hourly_median: 16.00, hourly_high: 20.00, annual_low: 27040, annual_median: 33280, annual_high: 41600, experience_level: "entry", education_requirement: "CDL or Valid License", certifications: ["CPR/First Aid", "Defensive Driving"], skills: ["Safe driving", "Patient assistance", "Route planning"], confidence_score: 0.87, source_details: "BLS OES, Indeed, Ohio JFS" },
    { role_title: "Fleet/Operations Manager", hourly_low: 22.00, hourly_median: 28.00, hourly_high: 36.00, annual_low: 45760, annual_median: 58240, annual_high: 74880, experience_level: "senior", education_requirement: "Bachelor's Degree", certifications: [], skills: ["Fleet management", "Scheduling", "Compliance"], confidence_score: 0.80, source_details: "BLS OES, Glassdoor" },
  ],
  "adult-day": [
    { role_title: "Program Aide", hourly_low: 13.00, hourly_median: 15.50, hourly_high: 19.00, annual_low: 27040, annual_median: 32240, annual_high: 39520, experience_level: "entry", education_requirement: "High School Diploma", certifications: ["CPR/First Aid"], skills: ["Activity facilitation", "Personal care", "Engagement"], confidence_score: 0.84, source_details: "BLS OES, Ohio JFS" },
    { role_title: "Program Director", hourly_low: 22.00, hourly_median: 28.00, hourly_high: 36.00, annual_low: 45760, annual_median: 58240, annual_high: 74880, experience_level: "senior", education_requirement: "Bachelor's Degree", certifications: ["Activity Director Cert"], skills: ["Program development", "Staff supervision", "Compliance"], confidence_score: 0.81, source_details: "BLS OES, Glassdoor" },
  ],
  "vocational-hab": [
    { role_title: "Job Coach", hourly_low: 14.00, hourly_median: 17.00, hourly_high: 22.00, annual_low: 29120, annual_median: 35360, annual_high: 45760, experience_level: "entry", education_requirement: "High School Diploma", certifications: ["CPR/First Aid", "DODD DSP"], skills: ["Job training", "Task analysis", "Employer relations"], confidence_score: 0.83, source_details: "BLS OES, Indeed, Ohio JFS" },
    { role_title: "Vocational Program Manager", hourly_low: 20.00, hourly_median: 26.00, hourly_high: 34.00, annual_low: 41600, annual_median: 54080, annual_high: 70720, experience_level: "senior", education_requirement: "Bachelor's Degree", certifications: ["CRC preferred"], skills: ["Program development", "Employment outcomes tracking", "Employer partnerships"], confidence_score: 0.79, source_details: "BLS OES, Glassdoor" },
  ],
};
