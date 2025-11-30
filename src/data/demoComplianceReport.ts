import { format } from "date-fns";

export interface DemoReportData {
  agencyName: string;
  reportDate: string;
  preparedBy: string;
  reviewPeriod: string;
  executiveSummary: string;
  strengths: string;
  areasForImprovement: string;
  actionItems: string;
  notes: string;
}

export const demoComplianceReportData: DemoReportData = {
  agencyName: "ABC Community Services LLC",
  reportDate: format(new Date(), "yyyy-MM-dd"),
  preparedBy: "Sarah Johnson, Program Director",
  reviewPeriod: "Q4 2024",
  executiveSummary: `This quarterly compliance report summarizes ABC Community Services' adherence to DODD regulatory requirements and internal quality standards. Overall compliance posture has improved significantly from the previous quarter, with notable progress in staff training completion and ISP documentation.

Key highlights include the successful resolution of 3 Plans of Correction, achieving 92% training compliance across all required certifications, and implementing a new documentation audit process that has reduced errors by 40%.

Areas requiring continued attention include medication administration recertification for 2 staff members (due within 30 days) and completion of remaining Site Prep checklist items before the scheduled DODD review.`,
  strengths: `• Staff Training Excellence: 92% of all required certifications are current, up from 78% last quarter
• Documentation Quality: ISP progress notes show 95% compliance with required elements
• Incident Response: All reportable incidents filed within 24-hour requirement this quarter
• Fire Safety: 100% completion rate on monthly fire drills with documented evacuation times averaging 2.5 minutes
• Staff Retention: Zero turnover this quarter, contributing to service continuity
• Quality Improvement: Successfully closed 3 POCs ahead of target dates`,
  areasForImprovement: `• Medication Administration: 2 staff members need recertification within 30 days (Maria Garcia, James Wilson)
• Background Checks: Robert Taylor's BCI renewal is due within 5 days - expedite processing
• Site Prep Completion: 15 checklist items remain incomplete before scheduled review
• Rights Documentation: Need to strengthen informed consent documentation for rights restrictions
• Vehicle Inspection: Annual safety inspections due next month for 2 transport vehicles`,
  actionItems: `1. URGENT: Schedule medication administration recertification for Maria Garcia and James Wilson by 12/15/2024
   - Assigned to: Training Coordinator
   - Status: In Progress

2. CRITICAL: Complete Robert Taylor's background check renewal by 12/10/2024
   - Assigned to: HR Manager
   - Status: Fingerprinting scheduled 12/8

3. Complete remaining Site Prep checklist items by 12/20/2024
   - Assigned to: Program Director
   - Status: 85% complete

4. Conduct mock survey with consultant before DODD review
   - Target Date: 12/18/2024
   - Status: Scheduled

5. Update rights restriction documentation for all individuals with current restrictions
   - Assigned to: Team Leads
   - Due Date: 12/15/2024`,
  notes: `Next DODD Site Review: Scheduled for January 2025

Staff Recognition: Emma Davis completed DSP Core Competency with highest scores in class - consider for mentorship role.

Budget Note: Training budget is at 85% utilization for the fiscal year. Recommend allocating remaining funds to defensive driving certification for additional staff.

Technology Update: New electronic documentation system implementation on track for January rollout. Staff training sessions scheduled for December.

Upcoming Events:
- Quality Improvement Committee Meeting: 12/12/2024
- County Board Quarterly Review: 12/18/2024
- Holiday Schedule Review: 12/20/2024`
};

// Scenario-specific report variations
export const scenarioReportData: Record<string, Partial<DemoReportData>> = {
  "new-agency": {
    agencyName: "New Horizons DD Services LLC",
    reviewPeriod: "Initial Certification Period",
    executiveSummary: `This report summarizes New Horizons DD Services' progress toward initial DODD certification. As a newly forming agency, we are establishing foundational compliance systems and working through the certification process.

Our team has completed 45% of the agency startup requirements, with focus on policy development, staff recruitment, and facility preparation. We have successfully secured our location, completed fire marshal inspection, and hired our initial staff team.

Key priorities for the coming month include completing remaining certification application requirements, finalizing staff training schedules, and preparing for the initial site review.`,
    strengths: `• Successfully completed LLC formation and business registration
• Secured compliant residential location with Certificate of Occupancy
• Hired experienced Program Manager with 8 years in DD services
• Policy manual completed using DODD-approved templates
• Strong relationship established with county board SSAs`,
    areasForImprovement: `• Complete remaining staff hiring (need 2 additional DSPs)
• Finish staff training requirements before serving individuals
• Set up electronic documentation system
• Complete Medicaid enrollment after certification
• Develop emergency backup staffing plan`,
    actionItems: `1. Complete DSP hiring by 12/20/2024
2. Schedule all new hire training for January start
3. Finalize Therap system setup and staff training
4. Prepare for certification site review (scheduled 1/15/2025)
5. Complete remaining policy acknowledgment forms`
  },
  "pre-survey": {
    agencyName: "Ready Care Services Inc.",
    reviewPeriod: "Pre-Survey Preparation Period",
    executiveSummary: `URGENT: DODD Site Review scheduled in 14 days. This report provides a compliance status update and identifies critical items requiring immediate attention.

Current overall readiness score: 72%. While significant progress has been made, several areas require urgent attention to ensure successful survey outcome.

Immediate priorities: Complete remaining Site Prep checklist items, ensure all staff certifications are current, and conduct final documentation review.`,
    strengths: `• Organization structure documentation complete and current
• Fire safety drills documented for past 12 months
• Staff accountability records organized and accessible
• ISPs current for all individuals served
• Incident reporting procedures followed consistently`,
    areasForImprovement: `• CRITICAL: 3 staff certifications expiring before survey date
• Documentation gaps identified in progress notes for 2 individuals
• Quality Excellence metrics need improvement
• Vehicle inspection due before survey date
• Need to complete mock survey with consultant`,
    actionItems: `1. URGENT: Complete certification renewals for 3 staff members by 12/8/2024
2. CRITICAL: Address documentation gaps in ISP progress notes by 12/10/2024
3. Complete mock survey with consultant on 12/12/2024
4. Ensure all Site Prep checklist items complete by 12/14/2024
5. Conduct final staff briefing on survey day procedures 12/15/2024`
  }
};
