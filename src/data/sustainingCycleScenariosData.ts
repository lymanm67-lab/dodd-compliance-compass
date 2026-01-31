// Scenarios and key points data for each sustaining cycle

export interface CycleScenarioData {
  scenarios: Array<{
    title: string;
    situation: string;
    response: string;
    outcome: string;
  }>;
  keyPoints: Array<{
    title: string;
    description: string;
    tip?: string;
  }>;
  ttsScript: string;
}

export const CYCLE_SCENARIOS_DATA: Record<string, CycleScenarioData> = {
  daily: {
    scenarios: [
      {
        title: "Missing Staff Coverage",
        situation: "A DSP calls off sick 30 minutes before their shift starts, leaving a residential home under-staffed.",
        response: "Immediately activate on-call staff, contact available part-time employees, and document the coverage gap in the incident log. Notify supervisory staff.",
        outcome: "Coverage maintained within ratio requirements. Documentation shows proactive response if surveyed."
      },
      {
        title: "Medication Administration Error",
        situation: "A staff member realizes they gave a PRN medication without documenting the reason in the MAR.",
        response: "Complete late entry documentation immediately with timestamp. Notify supervisor. Review MAR process with staff member and document corrective coaching.",
        outcome: "Error corrected same-day. Pattern tracking prevents future occurrences. Survey-ready documentation."
      },
      {
        title: "Incident Requiring Immediate Action",
        situation: "An individual has a behavioral escalation resulting in property damage during evening hours.",
        response: "Ensure safety first, complete incident documentation same-shift, determine if MUI criteria met, notify administrator immediately if reportable.",
        outcome: "Timely MUI reporting (if applicable), proper documentation chain, and individual safety maintained."
      }
    ],
    keyPoints: [
      {
        title: "Same-Day Documentation Rule",
        description: "All service documentation, MARs, and incident reports must be completed the same day they occur.",
        tip: "Set end-of-shift documentation check as a non-negotiable routine."
      },
      {
        title: "Staff Ratio Monitoring",
        description: "Verify staffing ratios are maintained at all times, especially during shift transitions.",
        tip: "Create a visual ratio chart for each site that staff can reference quickly."
      },
      {
        title: "Communication Handoffs",
        description: "Shift changes require formal communication handoff including individual status updates.",
        tip: "Use a standardized shift report form to ensure nothing is missed."
      },
      {
        title: "Billing Accuracy Check",
        description: "Verify daily that scheduled services match actual services provided before they become billing discrepancies.",
        tip: "Compare attendance logs to schedules at end of each day."
      }
    ],
    ttsScript: "Daily operations are the foundation of compliance success. Let me walk you through key scenarios and points. First scenario: Missing Staff Coverage. When a staff member calls off, immediately activate your on-call system and document all steps taken. Second scenario: Medication errors must be corrected with late entries the same day. Third scenario: Behavioral incidents require same-shift documentation and MUI assessment. Key points to remember: Always complete documentation the same day. Monitor staff ratios constantly. Formalize shift change handoffs. And verify billing accuracy daily before discrepancies accumulate."
  },
  weekly: {
    scenarios: [
      {
        title: "Training Expiration Alert",
        situation: "During weekly review, you discover a DSP's CPR certification expires in 5 days with no renewal scheduled.",
        response: "Immediately schedule emergency recertification. If certification lapses, reassign staff to non-direct care duties until renewed. Document action plan.",
        outcome: "Certification renewed before expiration or staff appropriately reassigned. No compliance gap."
      },
      {
        title: "Documentation Audit Findings",
        situation: "Spot-check reveals 3 individuals are missing progress notes for the past week.",
        response: "Meet with responsible staff immediately. Complete late entries with proper timestamps. Implement daily documentation verification for those staff.",
        outcome: "Documentation gaps closed. Staff accountability increased. System improved for prevention."
      },
      {
        title: "Open Action Item Review",
        situation: "Two action items from last month's internal audit remain unaddressed.",
        response: "Escalate to responsible parties with firm deadlines. Schedule follow-up meeting within 48 hours. Document escalation and barriers.",
        outcome: "Action items closed. Accountability demonstrated. Survey-ready documentation of follow-through."
      }
    ],
    keyPoints: [
      {
        title: "30-Day Training Buffer",
        description: "Schedule all training renewals at least 30 days before expiration to allow for scheduling conflicts.",
        tip: "Run training expiration reports every Monday morning."
      },
      {
        title: "Documentation Spot-Checks",
        description: "Audit 2-3 individual files weekly to catch patterns before they become systemic issues.",
        tip: "Rotate which staff and individuals you audit to get comprehensive coverage."
      },
      {
        title: "Team Communication",
        description: "Weekly team huddles build accountability and catch small issues before they grow.",
        tip: "Keep huddles to 15 minutes max with a standing agenda."
      },
      {
        title: "ISP Goal Progress",
        description: "Review progress notes weekly to ensure ISP goals are being actively addressed, not just maintained.",
        tip: "Look for specific examples of goal-directed activities in documentation."
      }
    ],
    ttsScript: "Weekly reviews help you stay ahead of compliance issues. Scenario one: Training expirations. Always check training status weekly and maintain a 30-day renewal buffer. Scenario two: When documentation audits reveal gaps, address them immediately and improve your daily verification systems. Scenario three: Open action items must be escalated if they remain unaddressed. Key points: Schedule trainings 30 days out. Do weekly spot-checks of 2 to 3 files. Hold brief team huddles. And verify ISP goals are being actively worked on, not just maintained."
  },
  monthly: {
    scenarios: [
      {
        title: "Billing Submission Deadline",
        situation: "It's the 5th of the month and you realize several claims from last month have documentation errors preventing submission.",
        response: "Prioritize claim correction. Contact affected staff for documentation amendments. Submit partial batch on time, document delayed claims with correction plan.",
        outcome: "Majority of billing submitted on time. Delayed claims documented with clear plan. Cash flow impact minimized."
      },
      {
        title: "Fire Drill Documentation Gap",
        situation: "During monthly review, you discover one residential site missed their required fire drill last month.",
        response: "Conduct fire drill immediately. Document the miss as a compliance gap. Implement calendar alerts for all sites. Review with site supervisor.",
        outcome: "Drill completed. Gap documented honestly. Prevention system improved."
      },
      {
        title: "MUI Trend Identified",
        situation: "Monthly MUI review shows 4 medication errors at the same site in the past 30 days.",
        response: "Investigate root cause. Implement targeted training. Increase supervision at that site. Create corrective action plan with measurable outcomes.",
        outcome: "Pattern interrupted. Staff competency improved. Documentation shows proactive quality improvement."
      }
    ],
    keyPoints: [
      {
        title: "Billing Calendar Discipline",
        description: "Know your MCO and County Board submission deadlines. Late submissions often mean delayed or denied payment.",
        tip: "Set billing preparation reminders 5 days before each deadline."
      },
      {
        title: "Fire Drill Compliance",
        description: "Monthly fire drills at residential sites are non-negotiable. Missing drills is a common citation.",
        tip: "Schedule all drills at the start of each month to prevent end-of-month scrambles."
      },
      {
        title: "Financial Reconciliation",
        description: "Compare billed amounts to payments received monthly to catch denials and underpayments early.",
        tip: "Create a simple spreadsheet tracking expected vs actual payments."
      },
      {
        title: "MUI Pattern Analysis",
        description: "Look beyond individual incidents to identify trends by type, location, staff, or time of day.",
        tip: "A simple tally chart by category can reveal patterns quickly."
      }
    ],
    ttsScript: "Monthly cycles focus on financial health and compliance milestones. Scenario one: Billing deadlines are critical. Submit what you can on time and document any delayed claims with correction plans. Scenario two: Fire drill gaps happen. When found, conduct the drill immediately, document honestly, and fix your reminder system. Scenario three: MUI trends require root cause analysis and corrective action. Key points: Know your billing deadlines and prepare 5 days early. Schedule fire drills at month start. Reconcile payments monthly. And analyze MUI patterns, not just individual incidents."
  },
  quarterly: {
    scenarios: [
      {
        title: "Comprehensive File Audit",
        situation: "Quarterly audit reveals 25% of individual files are missing updated consent forms.",
        response: "Generate list of missing consents. Schedule family contacts within 2 weeks. Implement consent tracking in file review checklist. Report findings to leadership.",
        outcome: "Consents obtained. System gap identified and fixed. Quality improvement documented."
      },
      {
        title: "ISP Annual Meeting Preparation",
        situation: "Three individuals have ISP meetings scheduled next month but their outcome data hasn't been compiled.",
        response: "Assign staff to compile outcome data immediately. Schedule pre-meeting prep sessions. Ensure all assessments are current before meetings.",
        outcome: "ISP meetings well-prepared. Individual-centered outcomes documented. Team input gathered."
      },
      {
        title: "Staff Performance Issues",
        situation: "Quarterly reviews identify two staff members with consistent documentation quality issues.",
        response: "Develop specific improvement plans with measurable goals. Provide targeted training. Set 30-day follow-up. Document all coaching conversations.",
        outcome: "Performance expectations clear. Improvement opportunity given. Documentation trail established."
      }
    ],
    keyPoints: [
      {
        title: "100% File Review",
        description: "Quarterly is the time to touch every individual file, not just spot-checks.",
        tip: "Create a quarterly file review schedule spreading reviews across 12 weeks."
      },
      {
        title: "ISP Outcome Preparation",
        description: "Compile outcome data continuously, not just before ISP meetings. Quarterly review ensures you're ready.",
        tip: "Use monthly progress note summaries to build your ISP outcome reports."
      },
      {
        title: "Staff Development Planning",
        description: "Use quarterly reviews for meaningful performance conversations, not just criticism.",
        tip: "Ask staff about their career goals and training interests."
      },
      {
        title: "Financial Health Check",
        description: "Review revenue trends, expense patterns, and cash flow quarterly to catch problems early.",
        tip: "Compare each quarter to the same quarter last year for meaningful trends."
      }
    ],
    ttsScript: "Quarterly reviews provide strategic oversight. Scenario one: Comprehensive file audits may reveal systemic gaps like missing consents. Create a tracking system and fix the root cause. Scenario two: ISP preparation requires compiled outcome data. Start this process well before meetings. Scenario three: Address staff performance issues with specific improvement plans and documentation. Key points: Touch every file quarterly, not just samples. Prepare ISP outcomes continuously. Use reviews for development, not just criticism. And compare financial trends year over year."
  },
  annual: {
    scenarios: [
      {
        title: "Certification Renewal Rush",
        situation: "Your DODD provider certification expires in 45 days and the renewal packet isn't started.",
        response: "Immediately assign staff to complete renewal requirements. Request extension if needed. Prioritize this above all other administrative tasks.",
        outcome: "Certification renewed, though process was stressful. Lesson learned to start 90 days out."
      },
      {
        title: "Insurance Coverage Gap",
        situation: "Annual review reveals your professional liability coverage hasn't been updated to reflect service expansion.",
        response: "Contact insurance broker immediately. Document current services and census. Obtain updated coverage before any claims arise.",
        outcome: "Coverage updated to match actual operations. Potential exposure eliminated."
      },
      {
        title: "Policy Manual Outdated",
        situation: "Annual policy review reveals several policies reference outdated DODD regulations from 3 years ago.",
        response: "Prioritize policy updates. Review all DODD rules changes. Update policies systematically. Train staff on significant changes.",
        outcome: "Policies aligned with current regulations. Staff trained. Survey readiness improved."
      }
    ],
    keyPoints: [
      {
        title: "90-Day Certification Rule",
        description: "Begin all certification and licensing renewals 90 days before expiration. No exceptions.",
        tip: "Put renewal start dates on your calendar when you receive current certificates."
      },
      {
        title: "Insurance Alignment",
        description: "Your insurance coverage must match your actual services, census, and operations.",
        tip: "Schedule annual insurance review meeting with your broker."
      },
      {
        title: "Policy Currency",
        description: "Policies must reflect current DODD rules, Ohio laws, and your actual practices.",
        tip: "Subscribe to DODD email updates to track rule changes throughout the year."
      },
      {
        title: "Strategic Planning",
        description: "Annual planning should include measurable goals, resource needs, and timeline.",
        tip: "Involve key staff in planning to increase buy-in and gather diverse perspectives."
      }
    ],
    ttsScript: "Annual requirements are critical compliance milestones. Scenario one: Never let certification renewals become emergencies. Start 90 days before expiration. Scenario two: Insurance coverage must match your actual operations. Review annually with your broker. Scenario three: Outdated policies are a common citation. Review all policies against current DODD rules annually. Key points: The 90-day rule for certifications is non-negotiable. Insurance must align with actual services. Keep policies current with regulations. And involve staff in strategic planning for better outcomes."
  }
};
