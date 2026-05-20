// Ohio HCBS / DODD recurring compliance deadlines
// Used by Compliance Calendar auto-seed
export interface OhioDeadlineTemplate {
  title: string;
  description: string;
  event_type: string;
  // Month/day for annual recurrence (1-indexed month)
  month: number;
  day: number;
  reminder_days: number;
  recurrence_pattern: "yearly" | "quarterly" | "monthly";
}

export const OHIO_COMPLIANCE_DEADLINES: OhioDeadlineTemplate[] = [
  // Annual labor / tax
  { title: "OSHA Form 300A — Post Summary", description: "Post the OSHA 300A injury/illness summary from Feb 1 through Apr 30 in a visible workplace location.", event_type: "deadline", month: 2, day: 1, reminder_days: 14, recurrence_pattern: "yearly" },
  { title: "W-2 / 1099 Distribution", description: "Distribute W-2s to employees and 1099s to contractors by Jan 31.", event_type: "deadline", month: 1, day: 31, reminder_days: 14, recurrence_pattern: "yearly" },
  { title: "BWC True-Up Report", description: "Ohio Bureau of Workers' Compensation payroll true-up due by Aug 15.", event_type: "deadline", month: 8, day: 15, reminder_days: 21, recurrence_pattern: "yearly" },

  // DODD / HCBS provider
  { title: "DODD Provider Recertification", description: "Annual DODD provider recertification deadline — verify expiration date in PSM.", event_type: "license-renewal", month: 12, day: 1, reminder_days: 60, recurrence_pattern: "yearly" },
  { title: "Annual Policy & Procedure Review", description: "Review and update all agency policies, P&P manual, and BSP procedures (OAC 5123-2-08).", event_type: "review", month: 1, day: 15, reminder_days: 30, recurrence_pattern: "yearly" },
  { title: "Annual MUI/UI Trend Analysis", description: "Compile and review the annual MUI/UI trend analysis report (OAC 5123-17-02 (G)).", event_type: "review", month: 1, day: 31, reminder_days: 30, recurrence_pattern: "yearly" },
  { title: "Annual Staff Training Compliance Audit", description: "Verify all DSPs are current on initial 8-hour orientation and annual 8-hour continuing ed.", event_type: "training", month: 6, day: 30, reminder_days: 30, recurrence_pattern: "yearly" },
  { title: "Annual Fire & Tornado Drills", description: "Confirm fire drills (quarterly) and tornado drills (annually) are documented per OAC 5123:2-3-04.", event_type: "drill", month: 4, day: 1, reminder_days: 14, recurrence_pattern: "yearly" },

  // Quarterly
  { title: "Quarterly Fire Drill — Q1", description: "Conduct and document Q1 fire drill at each licensed location.", event_type: "drill", month: 3, day: 31, reminder_days: 14, recurrence_pattern: "yearly" },
  { title: "Quarterly Fire Drill — Q2", description: "Conduct and document Q2 fire drill at each licensed location.", event_type: "drill", month: 6, day: 30, reminder_days: 14, recurrence_pattern: "yearly" },
  { title: "Quarterly Fire Drill — Q3", description: "Conduct and document Q3 fire drill at each licensed location.", event_type: "drill", month: 9, day: 30, reminder_days: 14, recurrence_pattern: "yearly" },
  { title: "Quarterly Fire Drill — Q4", description: "Conduct and document Q4 fire drill at each licensed location.", event_type: "drill", month: 12, day: 15, reminder_days: 14, recurrence_pattern: "yearly" },

  // Background checks / staff
  { title: "BCI/FBI Recheck Audit", description: "Audit all staff BCI/FBI background checks — required every 5 years; verify Abuser Registry monthly.", event_type: "review", month: 7, day: 1, reminder_days: 30, recurrence_pattern: "yearly" },
  { title: "Abuser Registry Monthly Check", description: "Monthly review of OAR/Nurse Aide Registry/excluded persons lists for all employees.", event_type: "review", month: new Date().getMonth() + 1, day: 1, reminder_days: 3, recurrence_pattern: "monthly" },

  // Medicaid / MCO
  { title: "MCO Recredentialing Cycle Review", description: "Review CareSource, Molina, Buckeye, UnitedHealthcare, AmeriHealth, Aetna recredentialing dates and CAQH attestation.", event_type: "license-renewal", month: 10, day: 1, reminder_days: 60, recurrence_pattern: "yearly" },
  { title: "CAQH Re-Attestation", description: "Re-attest CAQH ProView profile (required every 120 days).", event_type: "deadline", month: new Date().getMonth() + 1, day: 1, reminder_days: 14, recurrence_pattern: "quarterly" },

  // ODH / facility
  { title: "ODH License Renewal Window", description: "Begin ODH facility license renewal process (HEA-0411 / 0412 / 0413 / 0414) — typically 90 days before expiration.", event_type: "license-renewal", month: 9, day: 1, reminder_days: 60, recurrence_pattern: "yearly" },

  // HIPAA / Security
  { title: "Annual HIPAA Risk Assessment", description: "Conduct and document the annual HIPAA Security Risk Analysis (45 CFR 164.308).", event_type: "review", month: 11, day: 1, reminder_days: 30, recurrence_pattern: "yearly" },
  { title: "Annual HIPAA Refresher Training", description: "All workforce members complete annual HIPAA Privacy & Security training.", event_type: "training", month: 11, day: 15, reminder_days: 30, recurrence_pattern: "yearly" },
];

/**
 * Compute the next occurrence date for a deadline template.
 * Uses current year if month/day still in future, else next year.
 */
export function nextOccurrence(t: OhioDeadlineTemplate): string {
  const now = new Date();
  const year = now.getFullYear();
  let candidate = new Date(year, t.month - 1, t.day);
  if (candidate.getTime() < now.getTime()) {
    candidate = new Date(year + 1, t.month - 1, t.day);
  }
  return candidate.toISOString().slice(0, 10);
}
