// OTS Tracking Demo Data — scenarios, pitfalls, TTS scripts, and sample records

export const OTS_DEMO_INDIVIDUALS = [
  {
    id: "demo-ind-1",
    user_id: "demo",
    individual_name: "Marcus Johnson",
    medicaid_id: "OH-98234571",
    county_board: "Franklin County",
    status: "active",
    living_arrangement: "supported_living",
    benefits_received: ["ssi", "medicaid", "snap"],
    retirement_aging_out: false,
    guardian_name: null,
    guardian_phone: null,
    created_at: "2025-09-15T10:00:00Z",
    updated_at: "2026-01-20T14:30:00Z",
  },
  {
    id: "demo-ind-2",
    user_id: "demo",
    individual_name: "Aisha Williams",
    medicaid_id: "OH-77654892",
    county_board: "Cuyahoga County",
    status: "active",
    living_arrangement: "family_home",
    benefits_received: ["ssi", "medicaid", "snap", "hud_housing"],
    retirement_aging_out: false,
    guardian_name: "Patricia Williams",
    guardian_phone: "216-555-0134",
    created_at: "2025-06-01T09:00:00Z",
    updated_at: "2026-02-01T11:00:00Z",
  },
  {
    id: "demo-ind-3",
    user_id: "demo",
    individual_name: "David Chen",
    medicaid_id: "OH-55123908",
    county_board: "Hamilton County",
    status: "active",
    living_arrangement: "own_home_apartment",
    benefits_received: ["ssdi", "medicaid", "earned_income"],
    retirement_aging_out: false,
    guardian_name: null,
    guardian_phone: null,
    created_at: "2025-11-10T08:00:00Z",
    updated_at: "2026-01-28T16:00:00Z",
  },
  {
    id: "demo-ind-4",
    user_id: "demo",
    individual_name: "Samantha Rivera",
    medicaid_id: "OH-33987412",
    county_board: "Summit County",
    status: "active",
    living_arrangement: "group_home",
    benefits_received: ["ssi", "medicaid", "medicare"],
    retirement_aging_out: true,
    guardian_name: "Carlos Rivera",
    guardian_phone: "330-555-0278",
    created_at: "2025-08-20T10:00:00Z",
    updated_at: "2026-02-10T09:30:00Z",
  },
  {
    id: "demo-ind-5",
    user_id: "demo",
    individual_name: "Tyler Brooks",
    medicaid_id: "OH-44215683",
    county_board: "Montgomery County",
    status: "active",
    living_arrangement: "host_family",
    benefits_received: ["ssi", "medicaid"],
    retirement_aging_out: false,
    guardian_name: null,
    guardian_phone: null,
    created_at: "2026-01-05T10:00:00Z",
    updated_at: "2026-02-15T13:00:00Z",
  },
];

export const OTS_DEMO_REPORTS = [
  {
    id: "demo-rpt-1",
    user_id: "demo",
    individual_id: "demo-ind-1",
    reporting_period: "2026-Q1",
    ppce_status: "employed_integrated",
    is_employed: true,
    job_type: "individual_competitive",
    employer_name: "Kroger — Dublin Store",
    avg_hours_per_week: 24,
    avg_wage_per_hour: 14.50,
    job_coach_support: true,
    community_participation: "regularly",
    volunteer_hours: 6,
    day_service_type: null,
    day_service_provider: null,
    day_service_hours_per_week: null,
    transportation_type: "public_transit",
    transportation_barrier: false,
    notes: "Marcus has been thriving at Kroger. Job coach visits reduced to weekly check-ins.",
    submission_status: "submitted",
    submitted_at: "2026-02-10T10:00:00Z",
    created_at: "2026-02-05T09:00:00Z",
    // DODD-aligned fields
    isp_employment_goal: "Obtain and maintain competitive integrated employment in retail",
    isp_aligned: true,
    benefits_at_time: ["ssi", "medicaid", "snap", "earned_income"],
    living_arrangement_at_time: "supported_living",
    integrated_setting: true,
    above_minimum_wage: true,
    benefits_from_employer: false,
    separation_reason: null,
  },
  {
    id: "demo-rpt-2",
    user_id: "demo",
    individual_id: "demo-ind-2",
    reporting_period: "2026-Q1",
    ppce_status: "career_exploration",
    is_employed: false,
    job_type: null,
    employer_name: null,
    avg_hours_per_week: null,
    avg_wage_per_hour: null,
    job_coach_support: false,
    community_participation: "sometimes",
    volunteer_hours: 4,
    day_service_type: "vocational_habilitation",
    day_service_provider: "Opportunities for Ohioans",
    day_service_hours_per_week: 20,
    transportation_type: "agency_provided",
    transportation_barrier: false,
    notes: "Aisha is exploring interest areas. Participated in two job shadows this quarter.",
    submission_status: "ready",
    submitted_at: null,
    created_at: "2026-02-08T11:00:00Z",
    // DODD-aligned fields
    isp_employment_goal: "Explore career interests through job shadowing and community experiences",
    isp_aligned: true,
    benefits_at_time: ["ssi", "medicaid", "snap", "hud_housing"],
    living_arrangement_at_time: "family_home",
    integrated_setting: null,
    above_minimum_wage: null,
    benefits_from_employer: false,
    separation_reason: null,
  },
  {
    id: "demo-rpt-3",
    user_id: "demo",
    individual_id: "demo-ind-3",
    reporting_period: "2026-Q1",
    ppce_status: "self_employed",
    is_employed: true,
    job_type: "self_employment",
    employer_name: "David's Art Prints (Etsy)",
    avg_hours_per_week: 10,
    avg_wage_per_hour: 11.00,
    job_coach_support: false,
    community_participation: "regularly",
    volunteer_hours: 8,
    day_service_type: "community_based",
    day_service_provider: "Cincinnati Inclusion Network",
    day_service_hours_per_week: 12,
    transportation_type: "family",
    transportation_barrier: true,
    notes: "Transportation remains a barrier for David. Family provides rides but schedule is limited.",
    submission_status: "draft",
    submitted_at: null,
    created_at: "2026-02-12T14:00:00Z",
    // DODD-aligned fields
    isp_employment_goal: "Develop self-employment through art sales with community supports",
    isp_aligned: true,
    benefits_at_time: ["ssdi", "medicaid", "earned_income"],
    living_arrangement_at_time: "own_home_apartment",
    integrated_setting: true,
    above_minimum_wage: false,
    benefits_from_employer: false,
    separation_reason: null,
  },
  {
    id: "demo-rpt-4",
    user_id: "demo",
    individual_id: "demo-ind-4",
    reporting_period: "2026-Q1",
    ppce_status: "not_in_employment_services",
    is_employed: false,
    job_type: null,
    employer_name: null,
    avg_hours_per_week: null,
    avg_wage_per_hour: null,
    job_coach_support: false,
    community_participation: "rarely",
    volunteer_hours: 0,
    day_service_type: "adult_day",
    day_service_provider: "Summit DD Adult Services",
    day_service_hours_per_week: 25,
    transportation_type: "agency_provided",
    transportation_barrier: false,
    notes: "Samantha is transitioning to retirement-age services. ISP being updated to reflect aging-out goals.",
    submission_status: "draft",
    submitted_at: null,
    created_at: "2026-02-14T10:00:00Z",
    // DODD-aligned fields
    isp_employment_goal: "Transition to community-based retirement activities",
    isp_aligned: false,
    benefits_at_time: ["ssi", "medicaid", "medicare"],
    living_arrangement_at_time: "group_home",
    integrated_setting: null,
    above_minimum_wage: null,
    benefits_from_employer: false,
    separation_reason: "health_reasons",
  },
];

// ── Scenarios ──────────────────────────────────────────────────────
export const OTS_SCENARIOS = [
  {
    title: "Missing Quarterly Report at Deadline",
    description: "It's the last week of the quarter and you discover that 3 of your 12 individuals haven't had their OTS data collected yet. Staff responsible have been on leave.",
    example: "The SSA asks why employment data wasn't updated for Tyler, Samantha, and a third individual. County Board flags your agency for incomplete reporting.",
    pitfall: "Rushing to submit inaccurate data or guessing at employment status just to meet the deadline.",
    fix: "Use the OTS Prep Module's 'Missing Reports' alert to identify gaps early. Set up mid-quarter check-ins. Document actual status even if it means reporting 'Not Assessed' rather than guessing.",
  },
  {
    title: "PPCE Status Misclassification",
    description: "An individual attends a sheltered workshop but their PPCE status was recorded as 'Employed — Integrated' because they receive a paycheck.",
    example: "During a county board review, auditors flag that Marcus's employment setting doesn't match integrated employment criteria — it's actually a segregated work center.",
    pitfall: "Confusing 'receives wages' with 'integrated competitive employment.' OTS has specific definitions for each PPCE category.",
    fix: "Review DODD's PPCE category definitions before each submission. Use this module's built-in PPCE reference guide. When in doubt, consult your SSA or County Board employment coordinator.",
  },
  {
    title: "Transportation Barrier Not Documented",
    description: "An individual consistently misses community activities and day services. Staff reports they 'just don't want to go' but the real issue is unreliable transportation.",
    example: "Aisha's community participation drops from 'Regularly' to 'None' over two quarters. Investigation reveals her agency transport was cut due to budget, but nobody updated OTS.",
    pitfall: "Recording low community participation without investigating root causes. Transportation barriers affect PPCE outcomes and service planning.",
    fix: "Always document transportation type AND barriers in OTS reports. Flag barrier changes immediately. This data drives county-level transportation planning and funding.",
  },
  {
    title: "Day Service Hours Don't Match Billing",
    description: "Your OTS report shows an individual receiving 30 hours/week of vocational habilitation, but billing records only show 18 hours billed for the same period.",
    example: "A compliance audit cross-references OTS data with Medicaid billing claims. The 12-hour discrepancy triggers a deeper review of your agency's documentation practices.",
    pitfall: "Treating OTS reporting as separate from billing. Inconsistencies between OTS and claims data create audit risk.",
    fix: "Reconcile OTS day service hours with EVV/billing data before submitting. Use this module alongside the Billing module to verify consistency. Document any legitimate discrepancies in notes.",
  },
  {
    title: "Individual Transitions Between PPCE Stages",
    description: "An individual moves from Career Exploration to Job Search mid-quarter. Which PPCE status should be reported?",
    example: "David was in Career Exploration at the start of Q1 but secured a job shadow and moved to Job Search in February. The quarter-end report needs to reflect his current status.",
    pitfall: "Reporting the status from the beginning of the quarter rather than the end, or failing to document the progression.",
    fix: "OTS captures point-in-time status. Report the individual's PPCE status as of the last day of the reporting period. Use the notes field to document the progression within the quarter.",
  },
];

// ── Pitfalls ───────────────────────────────────────────────────────
export const OTS_PITFALLS = [
  {
    title: "Submitting Without ISP Alignment",
    description: "OTS employment goals should align with what's in the individual's ISP. Mismatches raise compliance flags.",
    tip: "Cross-reference each individual's ISP employment objectives before submitting OTS data. If the ISP says 'explore employment' but OTS shows 'not in employment services,' there's a disconnect.",
  },
  {
    title: "Ignoring the 'Not Assessed' Category",
    description: "Using 'Not Assessed' as a default instead of actually evaluating the individual's employment path.",
    tip: "'Not Assessed' should only apply when a genuine assessment hasn't occurred yet. Every individual should have a PPCE assessment at least annually. Track assessment dates in this module.",
  },
  {
    title: "Quarterly Deadline Surprises",
    description: "Waiting until the last week of the quarter to collect OTS data from direct care staff.",
    tip: "Set up monthly data collection touchpoints. Use the dashboard's progress tracker to monitor completion rates throughout the quarter, not just at deadline.",
  },
  {
    title: "Inconsistent Wage Reporting",
    description: "Reporting gross wages in one quarter and net wages in another, or mixing hourly and salary figures.",
    tip: "OTS expects average hourly wage. Always convert salary to hourly equivalent. Use gross (pre-tax) wages consistently. Document your calculation method.",
  },
  {
    title: "Missing Volunteer Hours",
    description: "Failing to track and report volunteer activities, which count toward community engagement outcomes.",
    tip: "Volunteer hours demonstrate community integration even when employment isn't the current goal. Train staff to log all volunteer activities, no matter how brief.",
  },
];

// ── TTS Narration Scripts ──────────────────────────────────────────
export const otsTTSScripts = {
  overview: `Welcome to the O-T-S Preparation Module. O-T-S stands for Outcome Tracking System — it's the D-O-D-D's statewide application that captures how people receiving developmental disabilities services are spending their days.

This module helps you prepare your O-T-S data before submitting it to the official portal. Think of it as your staging area — you can track each individual's employment status, community engagement, day services, and transportation here, then submit to the real O-T-S when everything is accurate.

On the dashboard, you'll see your current quarter's progress: how many individuals have reports, how many are missing, and the P-P-C-E status distribution across your agency. P-P-C-E stands for People's Place on the Path to Community Employment — it's the core metric that O-T-S tracks.

The Individuals tab lists everyone you're tracking, with their latest P-P-C-E status and whether they have a current-quarter report. The Reports tab shows all submitted and draft reports with quick status updates.

The goal is simple: no surprises at quarter-end. Use this module throughout the quarter to keep your data current and accurate.`,

  scenarios: `Let's walk through some real-world O-T-S reporting scenarios that every provider encounters.

First, the missing quarterly report. It's the last week of the quarter and you discover three individuals haven't had their data collected. This happens when staff are on leave or data collection isn't part of the regular workflow. The fix? Use the Missing Reports alert to identify gaps early and set up mid-quarter check-ins.

Second, P-P-C-E misclassification. This is the most common O-T-S error. An individual attends a sheltered workshop but gets recorded as Employed Integrated because they receive a paycheck. The D-O-D-D has very specific definitions for each P-P-C-E category — receiving wages doesn't automatically mean integrated employment.

Third, transportation barriers. When someone's community participation drops, investigate the root cause. If transportation was cut or became unreliable, that needs to be documented in O-T-S. This data drives county-level funding decisions.

Fourth, day service hour discrepancies. Your O-T-S report should match your billing records. If it shows 30 hours but you only billed 18, that triggers audit flags. Always reconcile before submitting.

And finally, P-P-C-E transitions. When someone moves between stages mid-quarter, report their status as of the last day of the reporting period and use notes to document the progression.`,

  pitfalls: `Now let's cover the common pitfalls in O-T-S reporting that can create compliance headaches.

The biggest one: submitting without I-S-P alignment. Your O-T-S employment data should match what's in each individual's Individual Service Plan. If the I-S-P says "explore employment" but O-T-S shows "not in employment services," that disconnect will get flagged.

Next, over-using "Not Assessed." This should only apply when a genuine P-P-C-E assessment hasn't occurred. Every individual should be assessed at least annually. Using it as a default is a compliance risk.

Quarterly deadline surprises — waiting until the last week to collect data from direct care staff. Set up monthly touchpoints instead. The dashboard's progress tracker helps you monitor completion rates throughout the quarter.

Inconsistent wage reporting is another common issue. O-T-S expects average hourly wages, gross, pre-tax. Don't mix hourly and salary, and don't switch between gross and net across quarters.

Finally, don't forget volunteer hours. They count toward community engagement outcomes and demonstrate integration even when employment isn't the current goal. Train staff to log all volunteer activities.`,

  tools: `The O-T-S Preparation Module includes several tools designed to streamline your quarterly reporting.

The Dashboard gives you a real-time view of your reporting progress — how many individuals have current-quarter reports, how many are missing, and your P-P-C-E distribution. The progress bar shows your completion percentage at a glance.

The Individuals tracker lets you manage everyone you're reporting on. Each person shows their latest P-P-C-E status and whether they need a current-quarter report. Click "Report" to open the comprehensive data entry form.

The Report Form covers all four O-T-S domains: Employment with P-P-C-E status, job type, wages, and hours. Community Engagement with participation levels and volunteer hours. Day Services with program type, provider, and weekly hours. And Transportation including type and barrier identification.

The Reports tab gives you a timeline view of all submissions with quick status updates — move reports from Draft to Ready to Submitted as you verify the data.

And don't forget the O-T-S Guide tab, which includes P-P-C-E category definitions and links to the official O-T-S portal and training resources.`,
};
