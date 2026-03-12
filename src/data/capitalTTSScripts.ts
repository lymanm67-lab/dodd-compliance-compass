/**
 * TTS narration scripts for FocusOS Capital walkthrough tab.
 * Acronyms spelled out for speech engine clarity.
 */

export const capitalOverviewScript = `Welcome to FocusOS Capital, your Credit Intelligence and Agency Financial Command Center. This module helps you understand your credit profile, identify Metro 2 reporting inconsistencies, prepare structured disputes, and manage financial readiness for launching or scaling your D-O-D-D service agency. Let me walk you through each scenario so you can get the most out of this powerful system.`;

export interface CapitalScenario {
  id: string;
  title: string;
  icon: string;
  narration: string;
  steps: string[];
  pitfall: {
    title: string;
    narration: string;
  };
}

export const capitalScenarios: CapitalScenario[] = [
  {
    id: "credit-upload",
    title: "Credit Report Upload & Analysis",
    icon: "CreditCard",
    narration: `Let's start with uploading your credit report. Navigate to the Credit Overview tab and click Upload Report. You can upload reports from Equifax, Experian, or TransUnion in P-D-F, C-S-V, or JSON format. Once uploaded, the A-I parsing engine extracts key fields like account name, balance, payment history, account status, date opened, and remarks codes. All accounts appear in a structured dashboard with pie charts showing your account status distribution and bar charts showing balance by account type. This is the foundation for everything else in FocusOS Capital.`,
    steps: [
      "Go to the Credit Overview tab",
      "Click 'Upload Report' and select your bureau",
      "Upload your file in PDF, CSV, or JSON format",
      "A-I automatically parses account data from your report",
      "Review parsed accounts in the structured dashboard",
      "Check pie and bar charts for visual insights",
    ],
    pitfall: {
      title: "Uploading Outdated Reports",
      narration: `A common pitfall is uploading credit reports that are more than 30 days old. Creditors update their reporting monthly, so an outdated report may show balances, statuses, or payment histories that have already changed. Always pull a fresh report before running any analysis. Using stale data can lead to filing disputes on items that have already been corrected, wasting your 30-day investigation window.`,
    },
  },
  {
    id: "metro2-scan",
    title: "Metro2 Compliance Scan",
    icon: "Shield",
    narration: `The Metro 2 Risk Scanner is one of the most powerful tools in this system. It compares every account on your credit report against Metro 2 reporting standards. The scanner detects issues like incorrect date of first delinquency, conflicting account status codes, charge-offs reported as open accounts, late payments reported after account closure, duplicate reporting, balance inconsistencies, and re-aged accounts. Each flagged item shows the severity level, a plain language explanation, the specific Metro 2 principle violated, and a recommended dispute action.`,
    steps: [
      "Ensure you have uploaded at least one credit report",
      "Navigate to the Metro2 Scanner tab",
      "Click 'Run Full Scan' to analyze all accounts",
      "Review flagged items sorted by severity",
      "Click any item to see the Metro2 principle violated",
      "Use recommended actions to prepare disputes",
    ],
    pitfall: {
      title: "Disputing Without Understanding the Violation",
      narration: `Many people file generic disputes saying an account is not mine or this is inaccurate without citing the specific Metro 2 violation. Credit bureaus are required to investigate, but vague disputes often get rubber-stamped as verified. Instead, reference the exact Metro 2 reporting standard that was violated. For example, cite section 8 point 1 if a charge-off is incorrectly reported as an open account. Specific, evidence-based disputes have a much higher success rate.`,
    },
  },
  {
    id: "funding-readiness",
    title: "Agency Funding Readiness Score",
    icon: "TrendingUp",
    narration: `The Funding Readiness Score is a proprietary metric ranging from 0 to 100 that evaluates your ability to qualify for agency funding. It considers six factors: payment history, credit utilization, negative accounts, credit age, business credit readiness, and debt-to-income ratio. The radar chart gives you a visual breakdown of each factor. The system provides specific improvement recommendations like reducing utilization below 30 percent, correcting reporting errors through the dispute manager, adding vendor tradelines through the business credit builder, and separating personal and business credit. Save your score to track progress over time.`,
    steps: [
      "Navigate to the Funding Score tab",
      "Review your current score and radar chart breakdown",
      "Adjust each factor using the sliders",
      "Follow the prioritized improvement recommendations",
      "Click 'Save Score' to store your snapshot",
      "Re-evaluate after making changes to track progress",
    ],
    pitfall: {
      title: "Applying for Funding Too Early",
      narration: `One of the biggest mistakes D-O-D-D agency owners make is applying for funding before their credit profile is ready. Every hard inquiry costs 2 to 5 points and stays on your report for two years. If you apply with a score below 60, you will likely get denied and damage your profile further. Use the Funding Readiness Score to know exactly when you are ready. Wait until your score is above 70 before submitting any funding applications. Patience here saves you thousands in higher interest rates and missed opportunities.`,
    },
  },
  {
    id: "medicaid-pipeline",
    title: "Medicaid Receivable Pipeline",
    icon: "Hospital",
    narration: `The Medicaid Pipeline Tracker gives you real-time visibility into your revenue cycle. Track claims at every stage: submitted, pending, approved, and denied. The pie chart shows your claims distribution and the bar chart visualizes receivable value by status. The system calculates your total receivables outstanding, average reimbursement cycle time, and expected payment timing. The Medicaid Payment Predictor estimates when payments will arrive based on historical cycles and flags potential delays. Save snapshots to build a historical record of your revenue cycle.`,
    steps: [
      "Navigate to the Medicaid Pipeline tab",
      "Enter your current claims data by status",
      "Review pie and bar charts for visual insights",
      "Check the payment predictor for expected dates",
      "Click 'Save Snapshot' to store your data",
      "Monitor denial rate trends over time",
    ],
    pitfall: {
      title: "Ignoring Denial Rate Trends",
      narration: `A slowly rising claim denial rate is one of the earliest warning signs of agency financial distress, but most providers do not notice it until it is too late. If your denial rate climbs above 5 percent, investigate immediately. Common causes include expired authorizations, incorrect billing codes, and missing documentation. The system alerts you when denial rates increase, but you need to act on those alerts quickly. A denial rate that reaches 15 percent can cut your effective revenue by 20 percent or more when you factor in resubmission costs and delayed payments.`,
    },
  },
  {
    id: "payroll-runway",
    title: "Payroll Runway Calculator",
    icon: "Clock",
    narration: `Payroll is the number one expense for D-O-D-D agencies, and running out of payroll coverage is the fastest way to lose your D-S-Ps and your clients. The Payroll Runway Calculator takes your current cash reserves, biweekly payroll obligations, and monthly operating expenses, then displays how many days of payroll coverage you have remaining. The cash depletion projection chart shows exactly when your reserves will run out. Green means above 60 days, which is healthy. Yellow means 30 to 60 days, which requires attention. Red means below 30 days, which is critical. Save snapshots to track your financial trajectory.`,
    steps: [
      "Navigate to the Payroll Runway tab",
      "Enter your current cash reserves",
      "Enter your biweekly payroll amount",
      "Enter monthly operating expenses",
      "Review the cash depletion projection chart",
      "Click 'Save Snapshot' to store your data",
    ],
    pitfall: {
      title: "Forgetting Payroll Tax Obligations",
      narration: `When calculating payroll runway, many agency owners only count direct wages and forget about payroll taxes, workers compensation, and benefits costs. Your true payroll obligation is typically 25 to 35 percent higher than gross wages alone. If you budget only for wages, you will run out of runway faster than expected and face I-R-S penalties for late payroll tax deposits. Always use your fully-loaded payroll cost, including employer contributions for Social Security, Medicare, state unemployment, and any benefits you provide. The calculator is only as accurate as the numbers you put in.`,
    },
  },
  {
    id: "survival-index",
    title: "DODD Agency Survival Index",
    icon: "Activity",
    narration: `The D-O-D-D Agency Survival Index is a predictive health score for your agency, ranging from 0 to 100. It evaluates five critical risk factors displayed in a radar chart: cash flow stability, payroll coverage, client census trends, claim approval rates, and compliance readiness. The score places your agency in one of three categories: low risk, moderate risk, or high risk. Each category comes with specific improvement recommendations. Save snapshots to track your trajectory and watch for trends. Three consecutive weeks of decline is a stronger warning signal than one bad score.`,
    steps: [
      "Navigate to the Survival Index tab",
      "Review your current composite score and radar chart",
      "Adjust each risk factor using the sliders",
      "Read the category-specific recommendations",
      "Click 'Save Snapshot' to track over time",
      "Address high-risk factors immediately",
    ],
    pitfall: {
      title: "Treating the Score as Static",
      narration: `The Survival Index changes as your financial situation changes, and many providers make the mistake of checking it once and then ignoring it. A score of 85 today can drop to 50 within two pay periods if a large Medicaid payment is delayed or a key client transitions out of your program. Set a weekly reminder to review your Survival Index. The trend matters more than any single number. Three consecutive weeks of decline, even small ones, is a stronger warning signal than one bad score followed by recovery. Use the trend to make proactive decisions, not reactive ones.`,
    },
  },
  {
    id: "compliance-officer",
    title: "AI Compliance Officer",
    icon: "ShieldAlert",
    narration: `The A-I Compliance Officer is your predictive audit readiness tool. It evaluates your agency across six critical areas: documentation completeness, billing compliance, staff certification currency, I-S-P and care plan alignment, incident reporting timeliness, and financial record integrity. Click Run Audit Risk Analysis to generate your score. The radar chart shows your strengths and vulnerabilities at a glance. The A-I then provides specific, actionable recommendations to improve your audit readiness before a D-O-D-D review happens. You can also ask the Compliance Officer direct questions about audit requirements and regulatory standards.`,
    steps: [
      "Navigate to the Compliance Officer tab",
      "Click 'Run Audit Risk Analysis'",
      "Review your overall audit readiness score",
      "Check the radar chart for risk distribution",
      "Read A-I generated compliance recommendations",
      "Ask specific questions in the Q-and-A section",
      "Address high-risk areas before your next audit",
    ],
    pitfall: {
      title: "Waiting Until Audit Notice to Prepare",
      narration: `The biggest mistake D-O-D-D providers make is waiting until they receive an audit notification to start preparing. By that point, you typically have 30 to 60 days to get everything in order, which is not enough time to fix systemic documentation gaps or compliance failures. The A-I Compliance Officer is designed to be used proactively. Run the analysis monthly, address the highest-risk items first, and maintain a consistent compliance routine. Agencies that prepare continuously score significantly higher on audits and avoid costly corrective action plans. Prevention costs a fraction of remediation.`,
    },
  },
];
