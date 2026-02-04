import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { seedDemoData, clearDemoData, isDemoDataSeeded } from "@/lib/demoDataSeeder";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { DemoLoadingSkeleton } from "@/components/DemoLoadingSkeleton";

interface DemoData {
  commitments: {
    id: string;
    intent: string;
    why: string;
    implement: string;
    learn: string;
    launch: string;
    progress: number;
    status: string;
    target_date: string;
    created_at: string;
  }[];
  events: {
    id: string;
    title: string;
    description: string;
    event_type: string;
    event_date: string;
    status: string;
  }[];
  partners: {
    id: string;
    partner_name: string;
    partner_email: string;
    status: string;
    commitment_id: string;
  }[];
  certifications: {
    name: string;
    staff_name: string;
    expiration_date: string;
    status: string;
  }[];
  staffMembers: {
    id: string;
    name: string;
    role: string;
    email: string;
    hire_date: string;
  }[];
  pocTemplates: {
    id: string;
    title: string;
    citation_type: string;
    status: string;
    target_date: string;
  }[];
  documents: {
    id: string;
    title: string;
    category: string;
    file_name: string;
    created_at: string;
  }[];
  ideaEvaluations: {
    id: string;
    idea_name: string;
    idea_category: string;
    status: string;
    created_at: string;
  }[];
}

interface DemoContextType {
  isDemoMode: boolean;
  demoLoading: boolean;
  demoDataCleared: boolean;
  toggleDemoMode: () => void;
  enableDemoMode: () => void;
  disableDemoMode: () => void;
  demoData: DemoData;
  refreshDemoData: () => void;
  clearDemoDataState: () => void;
}

// Demo POC templates for POC Helper page
export const demoPOCTemplates = [
  {
    id: "poc-demo-1",
    title: "Documentation Gap - ISP Progress Notes",
    citationType: "Documentation Deficiency",
    citationDescription: "During the annual review, it was noted that progress notes for 3 individuals served did not include all required elements as specified in OAC 5123-2-08. Specifically, notes lacked documentation of progress toward ISP goals and were missing staff signatures.",
    rootCause: "Staff were not adequately trained on the updated documentation requirements that went into effect in 2024. Additionally, the documentation system lacked clear prompts for required fields.",
    correctiveAction: "• Provide targeted training on documentation requirements to all DSPs by December 15th\n• Revise documentation forms to include all required elements with clear prompts\n• Implement weekly documentation audits by supervisors\n• Create a documentation checklist for staff reference",
    responsibleParty: "Program Director - Sarah Johnson",
    targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    verificationMethod: "• Monthly review of randomly selected documentation samples (minimum 10%)\n• Quarterly supervisor audits with documented findings\n• Annual competency assessment for all staff",
    status: "submitted" as const,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "poc-demo-2",
    title: "Training Compliance - Med Admin Renewals",
    citationType: "Training Requirement",
    citationDescription: "Two staff members were found to have administered medications after their medication administration certification had expired. Certifications expired on October 15, 2024, but staff continued to administer medications until October 28, 2024.",
    rootCause: "Training tracking system did not provide adequate advance notice of expiring certifications. Current system only sent reminders 7 days before expiration, which did not allow sufficient time to schedule and complete renewal training.",
    correctiveAction: "• Both staff members completed recertification on October 30, 2024\n• Implement 60/30/15 day training expiration alerts\n• Schedule monthly training sessions to ensure availability\n• Cross-train additional staff as certified medication trainers",
    responsibleParty: "Training Coordinator - Maria Garcia",
    targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    verificationMethod: "• Monthly training compliance reports reviewed by HR\n• Real-time dashboard monitoring of training status\n• Quarterly analysis of training completion rates",
    status: "approved" as const,
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "poc-demo-3",
    title: "Incident Reporting Delay",
    citationType: "Incident Reporting",
    citationDescription: "An incident involving a minor injury to an individual served was not reported to DODD within the required 24-hour timeframe. The incident occurred on November 5, 2024, but was not reported until November 8, 2024.",
    rootCause: "The staff member who witnessed the incident was not clear on the reporting requirements and believed the incident did not meet the threshold for mandatory reporting. Supervisor was unavailable for consultation over the weekend.",
    correctiveAction: "• Provide immediate refresher training on incident reporting to all staff\n• Create a quick-reference guide for incident classification\n• Establish on-call supervisor coverage for weekends\n• Implement incident reporting checklist",
    responsibleParty: "Quality Assurance Manager - Robert Taylor",
    targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    verificationMethod: "• Weekly review of all incidents for appropriate classification\n• Monthly audit of incident reporting timelines\n• Quarterly staff competency assessments on reporting requirements",
    status: "draft" as const,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "poc-demo-4",
    title: "Rights Restriction Documentation",
    citationType: "Rights Violation",
    citationDescription: "Documentation supporting a rights restriction for one individual did not include evidence of the team meeting or individual's informed consent as required by OAC 5123-2-06.",
    rootCause: "The rights restriction was implemented as an emergency measure and the team meeting was held verbally. Staff did not understand that even emergency restrictions require documented consent and team discussion.",
    correctiveAction: "• Complete all required documentation for the existing restriction\n• Develop emergency rights restriction protocol with documentation requirements\n• Train all team leads on rights restriction documentation\n• Add rights documentation to ISP review checklist",
    responsibleParty: "Program Director - Sarah Johnson",
    targetDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    verificationMethod: "• Quarterly rights restriction audits\n• Annual policy review with SSA\n• Staff competency verification during performance reviews",
    status: "implemented" as const,
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Demo Site Prep progress data - matches sitePrepItems IDs (sp1-sp16)
export const demoSitePrepProgress = [
  // Structure domain (sp1-sp4)
  { itemId: "sp1", status: "done" as const, notes: "Policy manual updated and reviewed on 11/15", assignedTo: "Sarah Johnson", dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { itemId: "sp2", status: "done" as const, notes: "Org chart updated with new hires - verified against roster", assignedTo: "Sarah Johnson" },
  { itemId: "sp3", status: "in_progress" as const, notes: "Main office done, need to post at satellite location", assignedTo: "Mike Williams", dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { itemId: "sp4", status: "done" as const, notes: "All 12 job descriptions on file and current" },
  // Compliance domain (sp5-sp8)
  { itemId: "sp5", status: "in_progress" as const, notes: "3 staff need renewal - scheduled for next week", assignedTo: "Maria Garcia", dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { itemId: "sp6", status: "done" as const, notes: "All 15 staff background checks current and filed" },
  { itemId: "sp7", status: "done" as const, notes: "No MUIs in past 90 days - reporting system verified" },
  { itemId: "sp8", status: "in_progress" as const, notes: "1 restriction needs updated documentation", assignedTo: "Robert Taylor", dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  // Accountability domain (sp9-sp11)
  { itemId: "sp9", status: "done" as const, notes: "All annual reviews completed in October" },
  { itemId: "sp10", status: "in_progress" as const, notes: "November logs pending supervisor signatures", assignedTo: "James Wilson", dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { itemId: "sp11", status: "done" as const, notes: "Therap training tracker fully updated" },
  // Leadership domain (sp12-sp13)
  { itemId: "sp12", status: "not_started" as const, notes: "Board requested update - need to draft by next quarter" },
  { itemId: "sp13", status: "done" as const, notes: "Program Director completed DODD leadership academy" },
  // Excellence domain (sp14-sp16)
  { itemId: "sp14", status: "done" as const, notes: "All 8 individuals have quarterly outcome tracking" },
  { itemId: "sp15", status: "in_progress" as const, notes: "QI committee met 11/10 - action items being documented", assignedTo: "Sarah Johnson" },
  { itemId: "sp16", status: "not_started" as const, notes: "Annual surveys scheduled for January" },
];

// Demo Site Visit Date
export const demoSiteVisitDate = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

// Demo Agency Startup progress - Enhanced with more realistic data
export const demoAgencyStartupProgress = [
  { module_id: "foundation", step_id: "vision", completed: true, notes: "Mission statement finalized - focusing on community-based residential services for adults with developmental disabilities in Franklin County. Core values: dignity, choice, and community inclusion." },
  { module_id: "foundation", step_id: "market", completed: true, notes: "County board contacted, identified need for residential services in south county area. Waitlist of 45+ individuals for residential services. Met with 3 SSAs who expressed interest in referrals." },
  { module_id: "foundation", step_id: "business-plan", completed: true, notes: "Business plan completed, secured $150k startup capital through SBA loan and personal investment. Projected break-even at 8 individuals served within 18 months." },
  { module_id: "legal", step_id: "entity", completed: true, notes: "LLC formed - ABC Community Services LLC. Articles filed with Ohio Secretary of State on 9/15/2024. Operating agreement executed." },
  { module_id: "legal", step_id: "registration", completed: true, notes: "EIN: 12-3456789 obtained 9/20/2024. State vendor registration complete. Workers comp account established with BWC." },
  { module_id: "legal", step_id: "insurance", completed: true, notes: "Coverage secured: General liability ($1M/$2M), Professional liability ($1M), Vehicle ($500k). Annual premium: $12,400. Effective 10/1/2024." },
  { module_id: "certification", step_id: "pre-cert", completed: true, notes: "Attended DODD provider orientation on 10/5/2024. Completed pre-certification checklist. Assigned certification specialist: John Smith (614-555-0123)." },
  { module_id: "certification", step_id: "application", completed: true, notes: "Application submitted 10/25/2024. All required attachments included. Received confirmation and assigned application ID: CERT-2024-1234." },
  { module_id: "certification", step_id: "site-review", completed: false, notes: "Site review scheduled for 12/15/2024 at 9:00 AM. Reviewer: Mary Johnson. Preparing mock survey with consultant 12/10/2024." },
  { module_id: "medicaid", step_id: "npi", completed: true, notes: "NPI: 1234567890 - obtained 10/15/2024. PECOS registration complete. Taxonomy code: 251S00000X (Community Based Residential Treatment)" },
  { module_id: "medicaid", step_id: "medicaid-enrollment", completed: false, notes: "Application prepared, waiting for DODD certification before submission. Target submission: 12/20/2024 (after certification)." },
  { module_id: "medicaid", step_id: "billing-setup", completed: false, notes: "Evaluating 3 billing systems: Therap, Foothold, and MediLinks. Demo scheduled with Therap 11/20/2024. Budget: $500/month." },
  { module_id: "operations", step_id: "policies", completed: true, notes: "Policy manual completed using DODD templates. 47 policies covering all required areas. Annual review date set for each policy. Staff acknowledgment forms ready." },
  { module_id: "operations", step_id: "location", completed: true, notes: "Residential location secured at 123 Main St. 4-bedroom home, ADA accessible. Lease signed through 2026. Fire marshal inspection passed 11/1/2024. Certificate of Occupancy obtained." },
  { module_id: "operations", step_id: "technology", completed: true, notes: "Selected Therap for EHR/documentation. Internet installed (fiber 500mbps). Laptops purchased for 3 staff. Backup internet hotspot configured. Security cameras installed." },
  { module_id: "staffing", step_id: "hiring", completed: true, notes: "Hired: 1 Program Manager (started 11/1), 2 full-time DSPs (starting 12/1), 1 part-time DSP (starting 12/1). 4 additional candidates in background check process." },
  { module_id: "staffing", step_id: "training", completed: false, notes: "Training schedule developed. CPR/First Aid: 11/25. DSP Core Competency: 12/2-12/6. Med Admin: 12/9-12/10. Rights training: 12/11. All staff must complete before serving individuals." },
  { module_id: "staffing", step_id: "culture", completed: false, notes: "Team building event scheduled 12/14/2024. Mission/values workshop planned. Staff recognition program outlined. Open door policy established." },
];

// Additional demo data for certifications page
export const demoCertificationTypes = [
  { id: "cert-type-1", name: "First Aid/CPR", description: "American Red Cross First Aid and CPR certification", validity_months: 24, is_required: true },
  { id: "cert-type-2", name: "Medication Administration", description: "DODD approved medication administration course", validity_months: 12, is_required: true },
  { id: "cert-type-3", name: "DSP Core Competency", description: "Direct Support Professional core competency training", validity_months: 12, is_required: true },
  { id: "cert-type-4", name: "Background Check (BCI/FBI)", description: "Bureau of Criminal Investigation background check", validity_months: 60, is_required: true },
  { id: "cert-type-5", name: "Rights & Dignity", description: "Individual rights and dignity training", validity_months: 12, is_required: true },
  { id: "cert-type-6", name: "Driver Safety", description: "Defensive driving and transportation safety", validity_months: 36, is_required: false },
];

// Enhanced demo staff certifications with variety of statuses (current, expiring, expired)
export const demoStaffCertifications = [
  // Staff 1 - Sarah Johnson (Team Lead) - Mostly current, one expiring
  { id: "sc-1", staff_id: "staff-1", certification_type_id: "cert-type-1", issue_date: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 550 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "CPR-2024-001", issuing_organization: "American Red Cross" },
  { id: "sc-2", staff_id: "staff-1", certification_type_id: "cert-type-2", issue_date: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 65 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "MED-2024-001", issuing_organization: "DODD Training Center" },
  { id: "sc-3", staff_id: "staff-1", certification_type_id: "cert-type-3", issue_date: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 165 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "DSP-2024-001", issuing_organization: "DODD" },
  { id: "sc-4a", staff_id: "staff-1", certification_type_id: "cert-type-4", issue_date: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 1425 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "BCI-2024-001", issuing_organization: "Ohio BCI" },
  { id: "sc-4b", staff_id: "staff-1", certification_type_id: "cert-type-5", issue_date: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 215 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "RD-2024-001", issuing_organization: "DODD" },
  
  // Staff 2 - Mike Williams (DSP) - One EXPIRING in 14 days (urgent)
  { id: "sc-5", staff_id: "staff-2", certification_type_id: "cert-type-1", issue_date: new Date(Date.now() - 700 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "CPR-2022-012", issuing_organization: "American Red Cross" },
  { id: "sc-6", staff_id: "staff-2", certification_type_id: "cert-type-3", issue_date: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 265 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "DSP-2024-002", issuing_organization: "DODD" },
  { id: "sc-6a", staff_id: "staff-2", certification_type_id: "cert-type-4", issue_date: new Date(Date.now() - 500 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 1325 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "BCI-2023-002", issuing_organization: "Ohio BCI" },
  
  // Staff 3 - Emma Davis (DSP) - Med admin EXPIRING in 45 days (warning)
  { id: "sc-7", staff_id: "staff-3", certification_type_id: "cert-type-1", issue_date: new Date(Date.now() - 500 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 230 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "CPR-2023-005", issuing_organization: "American Heart Association" },
  { id: "sc-8", staff_id: "staff-3", certification_type_id: "cert-type-2", issue_date: new Date(Date.now() - 320 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "MED-2023-003", issuing_organization: "DODD Training Center" },
  { id: "sc-9", staff_id: "staff-3", certification_type_id: "cert-type-3", issue_date: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 315 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "DSP-2024-003", issuing_organization: "DODD" },
  { id: "sc-9a", staff_id: "staff-3", certification_type_id: "cert-type-5", issue_date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 275 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "RD-2024-003", issuing_organization: "DODD" },
  
  // Staff 4 - James Wilson (DSP) - First Aid EXPIRED 5 days ago (critical!)
  { id: "sc-10", staff_id: "staff-4", certification_type_id: "cert-type-1", issue_date: new Date(Date.now() - 735 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "CPR-2022-007", issuing_organization: "American Red Cross" },
  { id: "sc-10a", staff_id: "staff-4", certification_type_id: "cert-type-3", issue_date: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 185 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "DSP-2024-004", issuing_organization: "DODD" },
  { id: "sc-10b", staff_id: "staff-4", certification_type_id: "cert-type-4", issue_date: new Date(Date.now() - 600 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 1225 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "BCI-2023-004", issuing_organization: "Ohio BCI" },
  
  // Staff 5 - Maria Garcia (Supervisor) - All current, has driver safety
  { id: "sc-11", staff_id: "staff-5", certification_type_id: "cert-type-1", issue_date: new Date(Date.now() - 600 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 130 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "CPR-2023-010", issuing_organization: "American Red Cross" },
  { id: "sc-12", staff_id: "staff-5", certification_type_id: "cert-type-2", issue_date: new Date(Date.now() - 250 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 115 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "MED-2024-005", issuing_organization: "DODD Training Center" },
  { id: "sc-13", staff_id: "staff-5", certification_type_id: "cert-type-3", issue_date: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 215 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "DSP-2024-005", issuing_organization: "DODD" },
  { id: "sc-14", staff_id: "staff-5", certification_type_id: "cert-type-4", issue_date: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 1525 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "BCI-2024-005", issuing_organization: "Ohio BCI" },
  { id: "sc-15", staff_id: "staff-5", certification_type_id: "cert-type-5", issue_date: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 245 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "RD-2024-005", issuing_organization: "DODD" },
  { id: "sc-16", staff_id: "staff-5", certification_type_id: "cert-type-6", issue_date: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 880 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "DRV-2024-001", issuing_organization: "Smith System" },
  
  // Staff 6 - Robert Taylor (DSP) - Newer employee, background check EXPIRING in 5 days
  { id: "sc-17", staff_id: "staff-6", certification_type_id: "cert-type-1", issue_date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 670 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "CPR-2024-006", issuing_organization: "American Red Cross" },
  { id: "sc-18", staff_id: "staff-6", certification_type_id: "cert-type-3", issue_date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 320 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "DSP-2024-006", issuing_organization: "DODD" },
  { id: "sc-19", staff_id: "staff-6", certification_type_id: "cert-type-4", issue_date: new Date(Date.now() - 1820 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "BCI-2019-006", issuing_organization: "Ohio BCI" },
  
  // Staff 7 - Lisa Brown (DSP) - Med admin EXPIRED 10 days ago
  { id: "sc-20", staff_id: "staff-7", certification_type_id: "cert-type-1", issue_date: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 430 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "CPR-2024-007", issuing_organization: "American Heart Association" },
  { id: "sc-21", staff_id: "staff-7", certification_type_id: "cert-type-2", issue_date: new Date(Date.now() - 375 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "MED-2023-007", issuing_organization: "DODD Training Center" },
  { id: "sc-22", staff_id: "staff-7", certification_type_id: "cert-type-3", issue_date: new Date(Date.now() - 250 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 115 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "DSP-2024-007", issuing_organization: "DODD" },
  { id: "sc-23", staff_id: "staff-7", certification_type_id: "cert-type-5", issue_date: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 185 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "RD-2024-007", issuing_organization: "DODD" },
  { id: "sc-24", staff_id: "staff-7", certification_type_id: "cert-type-4", issue_date: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiration_date: new Date(Date.now() + 1425 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], certificate_number: "BCI-2024-007", issuing_organization: "Ohio BCI" },
];

// Demo snapshot results for Dashboard
// Demo snapshot results - uses correct domain IDs matching complianceContent.ts
export const demoSnapshotResults = {
  "structure": "green",
  "compliance": "yellow",
  "accountability": "green",
  "leadership": "yellow",
  "excellence": "red",
};

// Demo Game Plan progress - tasks completed across all phases
export const demoGamePlanProgress = {
  completedTasks: [
    // Phase 1: Final Documentation (about 60% complete)
    "doc-1", "doc-2", "doc-3", "doc-4", "doc-5",
    "miss-1", "miss-2", "miss-3",
    "org-1", "org-2",
    // Phase 2: Mock Audit (about 75% complete)
    "self-1", "self-2", "self-3", "self-4", "self-5", "self-6",
    "peer-1", "peer-2", "peer-3", "peer-4",
    "cite-1", "cite-2", "cite-3", "cite-4", "cite-5",
    // Phase 3: Q&A Training (about 50% complete)
    "qa-1", "qa-2", "qa-3", "qa-4",
    "obj-1", "obj-2",
    "def-1", "def-2",
    "int-1", "int-2",
    // Phase 4: Final Week (about 30% complete)
    "before-1", "before-2",
    "brief-1",
    "env-1",
    "med-1", "med-2",
    // Phase 5: Visit Day (not started)
    // Phase 6: Post-Visit (not started)
  ],
  lastUpdated: new Date().toISOString(),
};

// Demo documents for Document Vault
export const demoDocuments = [
  // Policies (4 docs)
  { id: "doc-1", title: "Employee Handbook 2024", category: "policy" as const, fileName: "employee-handbook-2024.pdf", fileSize: 2456000, description: "Complete employee handbook with updated DODD policies and procedures", createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-5", title: "Medication Administration Policy", category: "policy" as const, fileName: "med-admin-policy.pdf", fileSize: 567000, description: "Updated medication administration procedures and documentation requirements", createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-7", title: "Individual Rights Policy", category: "policy" as const, fileName: "individual-rights-policy.pdf", fileSize: 423000, description: "Policy on individual rights, dignity, and person-centered practices", createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-11", title: "Incident Reporting Policy", category: "policy" as const, fileName: "incident-reporting-policy.pdf", fileSize: 312000, description: "Guidelines for MUI/UI reporting and documentation", createdAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString() },
  
  // POC Documents (3 docs - 1 expired, 1 expiring soon, 1 valid)
  { id: "doc-3", title: "POC - Documentation Gap Resolution", category: "poc" as const, fileName: "poc-documentation-gap.pdf", fileSize: 89000, description: "Plan of correction for ISP documentation gaps identified during annual review", expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-12", title: "POC - Training Compliance", category: "poc" as const, fileName: "poc-training-compliance.pdf", fileSize: 112000, description: "Corrective action for medication administration training gaps", expirationDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-13", title: "POC - Rights Restriction Documentation", category: "poc" as const, fileName: "poc-rights-restriction.pdf", fileSize: 98000, description: "Corrective action for missing rights restriction documentation", expirationDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
  
  // Certificates (5 docs - 1 expired, 2 expiring soon, 2 valid)
  { id: "doc-4", title: "CPR Certification - Sarah Johnson", category: "certificate" as const, fileName: "cpr-cert-sarah-johnson.pdf", fileSize: 245000, description: "American Red Cross CPR/First Aid certification", expirationDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-6", title: "DSP Core Competency - Mike Williams", category: "certificate" as const, fileName: "dsp-core-mike-williams.pdf", fileSize: 178000, description: "DSP core competency training completion certificate", expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], createdAt: new Date(Date.now() - 350 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 350 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-9", title: "Background Check - Robert Taylor", category: "certificate" as const, fileName: "bci-robert-taylor.pdf", fileSize: 89000, description: "BCI/FBI background check clearance", expirationDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], createdAt: new Date(Date.now() - 1800 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 1800 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-14", title: "Med Admin Cert - Maria Garcia", category: "certificate" as const, fileName: "med-admin-maria-garcia.pdf", fileSize: 156000, description: "Medication administration certification - EXPIRED", expirationDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], createdAt: new Date(Date.now() - 380 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 380 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-15", title: "First Aid Cert - Robert Taylor", category: "certificate" as const, fileName: "first-aid-robert-taylor.pdf", fileSize: 198000, description: "American Red Cross First Aid certification", expirationDate: new Date(Date.now() + 240 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], createdAt: new Date(Date.now() - 125 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 125 * 24 * 60 * 60 * 1000).toISOString() },
  
  // Monitoring Forms (3 docs)
  { id: "doc-2", title: "Fire Safety Drill Documentation", category: "monitoring" as const, fileName: "fire-drill-nov-2024.pdf", fileSize: 156000, description: "Monthly fire drill documentation and evacuation times", expirationDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-8", title: "Monthly Monitoring Form - October", category: "monitoring" as const, fileName: "monitoring-oct-2024.pdf", fileSize: 234000, description: "Monthly quality monitoring checklist and findings", createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-16", title: "Quarterly Health & Safety Audit", category: "monitoring" as const, fileName: "q3-health-safety-audit.pdf", fileSize: 456000, description: "Quarterly health and safety inspection results", createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString() },
  
  // Other Documents (2 docs)
  { id: "doc-10", title: "Incident Report Template", category: "other" as const, fileName: "incident-report-template.docx", fileSize: 45000, description: "Standard incident reporting form template", createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "doc-17", title: "Emergency Contact List", category: "other" as const, fileName: "emergency-contacts.xlsx", fileSize: 34000, description: "Staff and emergency contact information", createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
];

// Demo training statuses - comprehensive coverage for all staff
export const demoTrainingStatuses = [
  // Staff 1 - Sarah Johnson (Team Lead) - mostly current
  { staffId: "staff-1", trainingId: "first-aid-cpr", completedOn: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-1", trainingId: "med-admin", completedOn: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 65 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-1", trainingId: "rights-dignity", completedOn: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 165 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-1", trainingId: "dsp-core", completedOn: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 265 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  // Staff 2 - Mike Williams (DSP) - one expiring soon
  { staffId: "staff-2", trainingId: "first-aid-cpr", completedOn: new Date(Date.now() - 700 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-2", trainingId: "rights-dignity", completedOn: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 265 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-2", trainingId: "dsp-core", completedOn: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 215 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  // Staff 3 - Emma Davis (DSP) - med admin expiring soon
  { staffId: "staff-3", trainingId: "first-aid-cpr", completedOn: new Date(Date.now() - 500 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 230 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-3", trainingId: "med-admin", completedOn: new Date(Date.now() - 320 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-3", trainingId: "rights-dignity", completedOn: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 275 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-3", trainingId: "dsp-core", completedOn: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 245 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  // Staff 4 - James Wilson (DSP) - has EXPIRED first aid
  { staffId: "staff-4", trainingId: "first-aid-cpr", completedOn: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-4", trainingId: "rights-dignity", completedOn: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 165 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-4", trainingId: "dsp-core", completedOn: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 185 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  // Staff 5 - Maria Garcia (Supervisor) - all current
  { staffId: "staff-5", trainingId: "first-aid-cpr", completedOn: new Date(Date.now() - 600 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 130 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-5", trainingId: "med-admin", completedOn: new Date(Date.now() - 250 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 115 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-5", trainingId: "rights-dignity", completedOn: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 215 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-5", trainingId: "dsp-core", completedOn: new Date(Date.now() - 80 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 285 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  // Staff 6 - Robert Taylor (DSP) - newer employee, some missing
  { staffId: "staff-6", trainingId: "first-aid-cpr", completedOn: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 305 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-6", trainingId: "dsp-core", completedOn: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 320 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  // Staff 7 - Lisa Brown (DSP) - good standing
  { staffId: "staff-7", trainingId: "first-aid-cpr", completedOn: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 430 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-7", trainingId: "med-admin", completedOn: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 165 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-7", trainingId: "rights-dignity", completedOn: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 185 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { staffId: "staff-7", trainingId: "dsp-core", completedOn: new Date(Date.now() - 250 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], expiresOn: new Date(Date.now() + 115 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
];

// Demo staff members for Training page
export const demoStaffMembers = [
  { id: "staff-1", name: "Sarah Johnson", role: "Team Lead", location: "Main Office", hireDate: "2021-03-15" },
  { id: "staff-2", name: "Mike Williams", role: "DSP", location: "Residential Site A", hireDate: "2022-06-01" },
  { id: "staff-3", name: "Emma Davis", role: "DSP", location: "Day Program", hireDate: "2023-01-10" },
  { id: "staff-4", name: "James Wilson", role: "DSP", location: "Residential Site B", hireDate: "2022-09-20" },
  { id: "staff-5", name: "Maria Garcia", role: "Supervisor", location: "Main Office", hireDate: "2020-11-05" },
  { id: "staff-6", name: "Robert Taylor", role: "DSP", location: "Residential Site A", hireDate: "2023-04-15" },
  { id: "staff-7", name: "Lisa Brown", role: "DSP", location: "Day Program", hireDate: "2021-08-22" },
];

// Demo Team Members for Teams page
export const demoTeamMembers = [
  { id: "tm-1", name: "Sarah Johnson", email: "sarah.johnson@agency.com", role: "owner" as const, status: "active" as const, joined_at: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "tm-2", name: "Mike Williams", email: "mike.williams@agency.com", role: "admin" as const, status: "active" as const, joined_at: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "tm-3", name: "Maria Garcia", email: "maria.garcia@agency.com", role: "admin" as const, status: "active" as const, joined_at: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "tm-4", name: "Emma Davis", email: "emma.davis@agency.com", role: "member" as const, status: "active" as const, joined_at: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "tm-5", name: "Robert Taylor", email: "robert.taylor@agency.com", role: "member" as const, status: "active" as const, joined_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "tm-6", name: "Lisa Brown", email: "lisa.brown@agency.com", role: "viewer" as const, status: "pending" as const, joined_at: null },
  { id: "tm-7", name: "James Wilson", email: "james.wilson@agency.com", role: "member" as const, status: "pending" as const, joined_at: null },
];

export const demoTeam = {
  id: "demo-team-1",
  name: "Focused Driven Agency",
  description: "Main compliance and operations team",
  owner_id: "tm-1",
  created_at: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString(),
};

// Demo Decision Evaluations for Decisions page
export const demoDecisionEvaluations = [
  {
    ideaId: "decision-1",
    name: "Adult Day Services Expansion",
    description: "Expand adult day services to serve 15 additional individuals in Franklin County, requiring new location and 8 additional staff",
    serviceType: "Day Services",
    overallColor: "green" as const,
    summary: "This idea shows strong potential with manageable risks. County waitlist data supports demand and your documentation practices are solid.",
    keyPoints: [
      "Strong staff capacity supports expansion",
      "Low compliance risk provides stable foundation",
      "High revenue potential justifies investment",
      "Documentation systems are survey-ready",
    ],
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    ideaId: "decision-2",
    name: "Residential Services - 4-bed Home",
    description: "Open new 4-bed residential home for adults with DD in Delaware County",
    serviceType: "Residential",
    overallColor: "yellow" as const,
    summary: "This idea has merit but requires addressing some key concerns. Staff capacity is limited and training investment will be significant.",
    keyPoints: [
      "Limited staff capacity may strain operations",
      "Significant training investment required",
      "High revenue potential from residential rates",
      "Need to strengthen documentation systems first",
    ],
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    ideaId: "decision-3",
    name: "Remote Support Technology Pilot",
    description: "Implement remote support technology for 5 individuals to increase independence while reducing staff hours",
    serviceType: "Technology",
    overallColor: "green" as const,
    summary: "Strong potential with relatively low risk. Can start small and scale based on outcomes.",
    keyPoints: [
      "Low compliance risk with proper documentation",
      "Moderate training requirements",
      "Cost savings potential is significant",
      "Aligns with DODD technology initiatives",
    ],
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    ideaId: "decision-4",
    name: "Transportation Services Expansion",
    description: "Add transportation services for individuals in program and community members",
    serviceType: "Transportation",
    overallColor: "red" as const,
    summary: "Significant risks identified. Vehicle costs, liability insurance, and driver training create substantial barriers.",
    keyPoints: [
      "High compliance risk with vehicle regulations",
      "Large staffing requirement (CDL drivers)",
      "Limited revenue potential vs costs",
      "Insurance costs may be prohibitive",
    ],
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Demo Training Achievements for the Achievements page
export const demoTrainingAchievements = {
  courses: [
    {
      id: "demo-course-1",
      title: "DSP Core Competency",
      description: "Direct Support Professional core competency training covering essential skills for supporting individuals with developmental disabilities.",
      thumbnail_url: null,
      points_value: 100,
      estimated_minutes: 120,
      difficulty_level: "Intermediate",
      category: "Core Training",
      is_published: true,
      sort_order: 1,
      created_at: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
      modules: [
        { id: "dm-1", course_id: "demo-course-1", title: "Person-Centered Practices", description: null, content: null, video_url: null, points_value: 25, sort_order: 1, completed: true },
        { id: "dm-2", course_id: "demo-course-1", title: "Individual Rights & Dignity", description: null, content: null, video_url: null, points_value: 25, sort_order: 2, completed: true },
        { id: "dm-3", course_id: "demo-course-1", title: "Communication Strategies", description: null, content: null, video_url: null, points_value: 25, sort_order: 3, completed: true },
        { id: "dm-4", course_id: "demo-course-1", title: "Documentation Essentials", description: null, content: null, video_url: null, points_value: 25, sort_order: 4, completed: true },
      ],
      progress: {
        id: "dp-1",
        user_id: "demo-user",
        course_id: "demo-course-1",
        status: "completed" as const,
        started_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        completed_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        points_earned: 100,
      },
    },
    {
      id: "demo-course-2",
      title: "Medication Administration",
      description: "DODD-approved medication administration certification course for direct support professionals.",
      thumbnail_url: null,
      points_value: 150,
      estimated_minutes: 180,
      difficulty_level: "Advanced",
      category: "Health & Safety",
      is_published: true,
      sort_order: 2,
      created_at: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString(),
      modules: [
        { id: "dm-5", course_id: "demo-course-2", title: "Medication Safety Fundamentals", description: null, content: null, video_url: null, points_value: 30, sort_order: 1, completed: true },
        { id: "dm-6", course_id: "demo-course-2", title: "Administration Techniques", description: null, content: null, video_url: null, points_value: 40, sort_order: 2, completed: true },
        { id: "dm-7", course_id: "demo-course-2", title: "Documentation & Reporting", description: null, content: null, video_url: null, points_value: 40, sort_order: 3, completed: true },
        { id: "dm-8", course_id: "demo-course-2", title: "Error Prevention", description: null, content: null, video_url: null, points_value: 40, sort_order: 4, completed: true },
      ],
      progress: {
        id: "dp-2",
        user_id: "demo-user",
        course_id: "demo-course-2",
        status: "completed" as const,
        started_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        completed_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        points_earned: 150,
      },
    },
    {
      id: "demo-course-3",
      title: "Rights & Dignity Training",
      description: "Comprehensive training on individual rights, dignity, and person-centered support practices.",
      thumbnail_url: null,
      points_value: 75,
      estimated_minutes: 90,
      difficulty_level: "Beginner",
      category: "Core Training",
      is_published: true,
      sort_order: 3,
      created_at: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
      modules: [
        { id: "dm-9", course_id: "demo-course-3", title: "Understanding Rights", description: null, content: null, video_url: null, points_value: 25, sort_order: 1, completed: true },
        { id: "dm-10", course_id: "demo-course-3", title: "Promoting Dignity", description: null, content: null, video_url: null, points_value: 25, sort_order: 2, completed: true },
        { id: "dm-11", course_id: "demo-course-3", title: "Advocacy & Self-Determination", description: null, content: null, video_url: null, points_value: 25, sort_order: 3, completed: true },
      ],
      progress: {
        id: "dp-3",
        user_id: "demo-user",
        course_id: "demo-course-3",
        status: "completed" as const,
        started_at: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
        completed_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        points_earned: 75,
      },
    },
    {
      id: "demo-course-4",
      title: "Incident Reporting & MUI",
      description: "Learn proper incident reporting procedures and Major Unusual Incident (MUI) requirements.",
      thumbnail_url: null,
      points_value: 80,
      estimated_minutes: 75,
      difficulty_level: "Intermediate",
      category: "Compliance",
      is_published: true,
      sort_order: 4,
      created_at: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(),
      modules: [
        { id: "dm-12", course_id: "demo-course-4", title: "Incident Categories", description: null, content: null, video_url: null, points_value: 20, sort_order: 1, completed: true },
        { id: "dm-13", course_id: "demo-course-4", title: "Reporting Timelines", description: null, content: null, video_url: null, points_value: 20, sort_order: 2, completed: true },
        { id: "dm-14", course_id: "demo-course-4", title: "Documentation Requirements", description: null, content: null, video_url: null, points_value: 20, sort_order: 3, completed: false },
        { id: "dm-15", course_id: "demo-course-4", title: "Follow-up Procedures", description: null, content: null, video_url: null, points_value: 20, sort_order: 4, completed: false },
      ],
      progress: {
        id: "dp-4",
        user_id: "demo-user",
        course_id: "demo-course-4",
        status: "in_progress" as const,
        started_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        completed_at: null,
        points_earned: 40,
      },
    },
    {
      id: "demo-course-5",
      title: "First Aid & CPR Essentials",
      description: "American Red Cross certified First Aid and CPR training for healthcare providers.",
      thumbnail_url: null,
      points_value: 100,
      estimated_minutes: 120,
      difficulty_level: "Intermediate",
      category: "Health & Safety",
      is_published: true,
      sort_order: 5,
      created_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      modules: [
        { id: "dm-16", course_id: "demo-course-5", title: "Emergency Response Basics", description: null, content: null, video_url: null, points_value: 25, sort_order: 1, completed: true },
        { id: "dm-17", course_id: "demo-course-5", title: "CPR Techniques", description: null, content: null, video_url: null, points_value: 25, sort_order: 2, completed: false },
        { id: "dm-18", course_id: "demo-course-5", title: "Wound Care & First Aid", description: null, content: null, video_url: null, points_value: 25, sort_order: 3, completed: false },
        { id: "dm-19", course_id: "demo-course-5", title: "Emergency Scenarios", description: null, content: null, video_url: null, points_value: 25, sort_order: 4, completed: false },
      ],
      progress: {
        id: "dp-5",
        user_id: "demo-user",
        course_id: "demo-course-5",
        status: "in_progress" as const,
        started_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        completed_at: null,
        points_earned: 25,
      },
    },
  ],
  badges: [
    {
      id: "demo-badge-1",
      user_id: "demo-user",
      badge_type: "course_demo-course-1",
      badge_name: "DSP Core Competency Graduate",
      description: "Completed the DSP Core Competency course",
      earned_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "demo-badge-2",
      user_id: "demo-user",
      badge_type: "course_demo-course-2",
      badge_name: "Medication Administration Certified",
      description: "Completed the Medication Administration course",
      earned_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "demo-badge-3",
      user_id: "demo-user",
      badge_type: "course_demo-course-3",
      badge_name: "Rights & Dignity Champion",
      description: "Completed the Rights & Dignity Training course",
      earned_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "demo-badge-4",
      user_id: "demo-user",
      badge_type: "milestone_first_course",
      badge_name: "First Steps",
      description: "Completed your first training course",
      earned_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "demo-badge-5",
      user_id: "demo-user",
      badge_type: "milestone_streak",
      badge_name: "Learning Streak",
      description: "Completed 3 courses in one month",
      earned_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  totalPoints: 390,
};

const demoData: DemoData = {
  commitments: [
    {
      id: "demo-1",
      intent: "Complete DSP Core Competency Training for all new hires within 30 days",
      why: "Ensures staff are properly trained and compliant with DODD requirements before working independently",
      implement: "Schedule weekly training sessions, assign mentor for each new hire, track completion in certification tracker",
      learn: "Review OhioISP training modules, download competency checklists, schedule observation assessments",
      launch: "Starting Monday with orientation schedule",
      progress: 75,
      status: "active",
      target_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "demo-2",
      intent: "Update all Individual Service Plans (ISPs) before annual review deadline",
      why: "ISPs are required to be current for compliance reviews and to ensure quality person-centered care",
      implement: "Create ISP update calendar, assign staff leads for each individual, schedule team meetings",
      learn: "Review OhioISP guidelines, attend ISP writing workshop next week",
      launch: "Begin with 5 ISPs due this month",
      progress: 45,
      status: "active",
      target_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "demo-3",
      intent: "Implement fire drill documentation system across all locations",
      why: "Proper documentation prevents citations and ensures safety protocols are followed",
      implement: "Create digital drill log, train staff on documentation, set monthly reminders",
      learn: "Review fire safety requirements, order emergency equipment",
      launch: "Pilot at main location this week",
      progress: 100,
      status: "completed",
      target_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "demo-4",
      intent: "Establish quarterly staff satisfaction survey process",
      why: "Staff retention improves service quality and reduces compliance risks from turnover",
      implement: "Create anonymous survey, schedule quarterly distribution, establish feedback review meetings",
      learn: "Research best practices for staff engagement surveys",
      launch: "First survey goes out December 1st",
      progress: 30,
      status: "active",
      target_date: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  events: [
    // OVERDUE events (critical - past due date with upcoming status)
    {
      id: "event-overdue-1",
      title: "OVERDUE: Incident Report Submission",
      description: "MUI incident report from last week still pending submission to DODD portal",
      event_type: "deadline",
      event_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-overdue-2",
      title: "OVERDUE: Fire Extinguisher Inspection",
      description: "Monthly fire extinguisher check was due - safety compliance issue",
      event_type: "drill",
      event_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-overdue-3",
      title: "OVERDUE: Background Check - New Hire",
      description: "Jennifer Martinez started 2 weeks ago - BCI/FBI still pending",
      event_type: "certification",
      event_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    // URGENT events (due within 3 days)
    {
      id: "event-urgent-1",
      title: "URGENT: EVV Corrections Due",
      description: "Missing EVV entries from last pay period must be corrected before billing deadline",
      event_type: "deadline",
      event_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-urgent-2",
      title: "URGENT: ISP Signature Needed",
      description: "Individual B's ISP update requires guardian signature before implementation",
      event_type: "deadline",
      event_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    // Upcoming events
    {
      id: "event-1",
      title: "DODD Annual Site Review",
      description: "Scheduled compliance review - ensure all documentation is current and staff are prepared",
      event_type: "review",
      event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-2",
      title: "CPR Certification Renewal - Team A",
      description: "5 staff members need renewal: Sarah J., Mike W., Emma D., James W., Lisa B.",
      event_type: "certification",
      event_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-3",
      title: "Quarterly ISP Reviews Due",
      description: "Complete quarterly progress notes for all 12 individuals served",
      event_type: "deadline",
      event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-4",
      title: "Fire Drill - Main Location",
      description: "Monthly fire drill and documentation - all shifts must participate",
      event_type: "drill",
      event_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-5",
      title: "Background Check Renewal - Robert Taylor",
      description: "BCI/FBI renewal required - fingerprinting scheduled",
      event_type: "certification",
      event_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-6",
      title: "Medication Administration Recertification",
      description: "Maria Garcia and James Wilson - annual med admin recert",
      event_type: "certification",
      event_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-7",
      title: "Quality Improvement Meeting",
      description: "Monthly QI team meeting - review incidents and action items",
      event_type: "other",
      event_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-8",
      title: "Rights Training Renewal",
      description: "Annual rights and dignity training for all direct support staff",
      event_type: "certification",
      event_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-9",
      title: "County Board Review Meeting",
      description: "Quarterly meeting with county board service coordinator",
      event_type: "review",
      event_date: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-10",
      title: "Vehicle Inspection Due",
      description: "Annual safety inspection for agency transport vehicles",
      event_type: "deadline",
      event_date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-11",
      title: "Policy Manual Review",
      description: "Annual review and update of all agency policies",
      event_type: "deadline",
      event_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-12",
      title: "Emergency Drill - Tornado",
      description: "Quarterly severe weather drill and documentation",
      event_type: "drill",
      event_date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    // New upcoming events
    {
      id: "event-18",
      title: "Staff Performance Reviews",
      description: "Annual performance evaluations for all DSP staff",
      event_type: "deadline",
      event_date: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-19",
      title: "First Aid Training - New Hires",
      description: "Required first aid certification for 2 new employees",
      event_type: "certification",
      event_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-20",
      title: "Incident Review Committee",
      description: "Monthly review of all reported incidents",
      event_type: "review",
      event_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-21",
      title: "Emergency Contact List Update",
      description: "Quarterly update of emergency contacts for all individuals",
      event_type: "deadline",
      event_date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-22",
      title: "Medication Audit",
      description: "Monthly medication count and documentation audit",
      event_type: "review",
      event_date: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-23",
      title: "Budget Planning Meeting",
      description: "Annual budget review and planning for next fiscal year",
      event_type: "other",
      event_date: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-24",
      title: "DSP Appreciation Day",
      description: "Recognition event for Direct Support Professionals",
      event_type: "other",
      event_date: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    {
      id: "event-25",
      title: "Health & Safety Committee",
      description: "Quarterly safety review and risk assessment",
      event_type: "review",
      event_date: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "upcoming",
    },
    // Completed events (past)
    {
      id: "event-13",
      title: "Fire Drill - All Locations",
      description: "Monthly fire drill completed successfully at all sites",
      event_type: "drill",
      event_date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
    {
      id: "event-14",
      title: "DSP Core Training - New Hires",
      description: "Completed orientation and core competency training for 3 new staff",
      event_type: "certification",
      event_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
    {
      id: "event-15",
      title: "ISP Team Meeting - Individual A",
      description: "Annual ISP review and goal setting meeting",
      event_type: "review",
      event_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
    {
      id: "event-16",
      title: "Staff Meeting",
      description: "Monthly all-staff meeting - policy updates discussed",
      event_type: "other",
      event_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
    {
      id: "event-17",
      title: "Quarterly Documentation Audit",
      description: "Internal audit of ISP documentation completed - 2 findings addressed",
      event_type: "review",
      event_date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
    // More completed events
    {
      id: "event-26",
      title: "Medication Training Completed",
      description: "Annual med admin recertification for 4 staff members",
      event_type: "certification",
      event_date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
    {
      id: "event-27",
      title: "Vehicle Maintenance",
      description: "Routine maintenance completed on all agency vehicles",
      event_type: "other",
      event_date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
    {
      id: "event-28",
      title: "Rights Training - All Staff",
      description: "Annual rights and dignity training completed",
      event_type: "certification",
      event_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
    {
      id: "event-29",
      title: "Tornado Drill",
      description: "Quarterly emergency drill - all locations",
      event_type: "drill",
      event_date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
    {
      id: "event-30",
      title: "SSA Coordination Meeting",
      description: "Monthly coordination call with county SSAs",
      event_type: "review",
      event_date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "completed",
    },
  ],
  partners: [
    {
      id: "partner-1",
      partner_name: "Sarah Johnson",
      partner_email: "sarah.johnson@agency.com",
      status: "active",
      commitment_id: "demo-1",
    },
    {
      id: "partner-2",
      partner_name: "Mike Williams",
      partner_email: "mike.williams@agency.com",
      status: "active",
      commitment_id: "demo-2",
    },
    {
      id: "partner-3",
      partner_name: "Director Smith",
      partner_email: "director@agency.com",
      status: "active",
      commitment_id: "demo-4",
    },
  ],
  certifications: [
    { name: "First Aid/CPR", staff_name: "Sarah Johnson", expiration_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "valid" },
    { name: "First Aid/CPR", staff_name: "Mike Williams", expiration_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "expiring" },
    { name: "Medication Administration", staff_name: "Maria Garcia", expiration_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "expiring" },
    { name: "Medication Administration", staff_name: "James Wilson", expiration_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "expiring" },
    { name: "DSP Core Competency", staff_name: "Emma Davis", expiration_date: new Date(Date.now() + 240 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "valid" },
    { name: "Background Check (BCI)", staff_name: "Robert Taylor", expiration_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "urgent" },
    { name: "Rights & Dignity", staff_name: "Lisa Brown", expiration_date: new Date(Date.now() + 300 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "valid" },
    { name: "DODD Core Training", staff_name: "Sarah Johnson", expiration_date: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "valid" },
    { name: "Driver Safety", staff_name: "Mike Williams", expiration_date: new Date(Date.now() + 400 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "valid" },
    { name: "Positive Behavior Support", staff_name: "Maria Garcia", expiration_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], status: "valid" },
  ],
  staffMembers: [
    { id: "staff-1", name: "Sarah Johnson", role: "Team Lead", email: "sarah.johnson@agency.com", hire_date: "2021-03-15" },
    { id: "staff-2", name: "Mike Williams", role: "DSP", email: "mike.williams@agency.com", hire_date: "2022-06-01" },
    { id: "staff-3", name: "Emma Davis", role: "DSP", email: "emma.davis@agency.com", hire_date: "2023-01-10" },
    { id: "staff-4", name: "James Wilson", role: "DSP", email: "james.wilson@agency.com", hire_date: "2022-09-20" },
    { id: "staff-5", name: "Maria Garcia", role: "Supervisor", email: "maria.garcia@agency.com", hire_date: "2020-11-05" },
    { id: "staff-6", name: "Robert Taylor", role: "DSP", email: "robert.taylor@agency.com", hire_date: "2023-04-15" },
    { id: "staff-7", name: "Lisa Brown", role: "DSP", email: "lisa.brown@agency.com", hire_date: "2021-08-22" },
  ],
  pocTemplates: [
    { id: "poc-1", title: "Documentation Gap - ISP Goals", citation_type: "documentation", status: "in_progress", target_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
    { id: "poc-2", title: "Training Record Missing", citation_type: "training", status: "completed", target_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
    { id: "poc-3", title: "Medication Count Discrepancy", citation_type: "health_safety", status: "pending", target_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  ],
  documents: [
    { id: "doc-1", title: "Employee Handbook 2024", category: "policies", file_name: "employee-handbook-2024.pdf", created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "doc-2", title: "ISP Documentation Guide", category: "training", file_name: "isp-documentation-guide.pdf", created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "doc-3", title: "Medication Administration Policy", category: "policies", file_name: "med-admin-policy.pdf", created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "doc-4", title: "Emergency Procedures Manual", category: "safety", file_name: "emergency-procedures.pdf", created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "doc-5", title: "Rights Training Materials", category: "training", file_name: "rights-training.pdf", created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "doc-6", title: "Incident Reporting Form Template", category: "forms", file_name: "incident-report-template.docx", created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
  ],
  ideaEvaluations: [
    { id: "idea-1", idea_name: "Community Employment Program", idea_category: "employment", status: "green", created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "idea-2", idea_name: "Transportation Service Expansion", idea_category: "non-medical-transportation", status: "yellow", created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "idea-3", idea_name: "Respite Care Weekend Program", idea_category: "respite", status: "green", created_at: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString() },
    { id: "idea-4", idea_name: "Technology Skills Training", idea_category: "vocational-habilitation", status: "yellow", created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  ],
};

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(() => {
    return localStorage.getItem("demo-mode") === "true";
  });
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoDataCleared, setDemoDataCleared] = useState(false);

  // Persist demo mode state
  useEffect(() => {
    localStorage.setItem("demo-mode", isDemoMode.toString());
  }, [isDemoMode]);

  // Auto-disable demo mode when user SIGNS IN (not when already signed in)
  // Only trigger on the actual SIGNED_IN event, not on initial page load
  useEffect(() => {
    let initialLoad = true;
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // Only disable demo mode if user explicitly signs in while demo mode is active
      // Skip on initial page load to allow authenticated users to use demo mode
      if (event === "SIGNED_IN" && session?.user && isDemoMode && !initialLoad) {
        clearDemoData();
        setIsDemoMode(false);
        toast.success("Welcome! Switched to your live data.", {
          description: "Your demo data has been cleared."
        });
      }
      initialLoad = false;
    });

    return () => subscription.unsubscribe();
  }, [isDemoMode]);

  const toggleDemoMode = async () => {
    if (isDemoMode) {
      clearDemoData();
      setIsDemoMode(false);
      toast.info("Demo mode disabled", {
        description: "Demo data cleared. Your personal entries have been preserved."
      });
      // Auto-refresh to clear data from views
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } else {
      setDemoLoading(true);
      // Small delay to show loading state
      await new Promise(resolve => setTimeout(resolve, 300));
      seedDemoData();
      setIsDemoMode(true);
      setDemoLoading(false);
      toast.success("Demo mode enabled!", {
        description: "Pages now show sample data."
      });
      // Auto-refresh after a short delay
      setTimeout(() => {
        window.location.reload();
      }, 800);
    }
  };

  const enableDemoMode = () => {
    if (!isDemoMode) {
      seedDemoData();
      setIsDemoMode(true);
      toast.success("Demo mode enabled!");
    }
  };

  const disableDemoMode = () => {
    if (isDemoMode) {
      clearDemoData();
      setIsDemoMode(false);
      toast.info("Demo mode disabled");
    }
  };

  const refreshDemoData = () => {
    // Force re-render by toggling state
    clearDemoData();
    seedDemoData();
    setDemoDataCleared(false);
  };

  const clearDemoDataState = () => {
    setDemoDataCleared(true);
  };

  return (
    <DemoContext.Provider value={{ isDemoMode, demoLoading, demoDataCleared, toggleDemoMode, enableDemoMode, disableDemoMode, demoData, refreshDemoData, clearDemoDataState }}>
      {demoLoading && <DemoLoadingSkeleton />}
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemo must be used within a DemoProvider");
  }
  return context;
}
