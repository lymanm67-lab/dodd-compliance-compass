/**
 * Tab-specific TTS overview + scenario scripts for FocusOS Capital modules.
 * Acronyms spelled out for speech engine clarity (e.g., I-D-D, D-O-D-D, D-S-P).
 */

export interface TabTTSScenario {
  id: string;
  title: string;
  narration: string;
  steps: string[];
  pitfall?: {
    title: string;
    narration: string;
  };
}

export interface TabTTSConfig {
  overview: string;
  scenarios: TabTTSScenario[];
}

export const creditOverviewTTS: TabTTSConfig = {
  overview: `Welcome to Credit Overview. This is your central dashboard for understanding your personal credit profile across all three bureaus: Equifax, Experian, and TransUnion. Here you can upload credit reports, view parsed account data, track balances and payment status, and follow the Credit Repair Pathway. Think of this as your credit command center — everything starts here.`,
  scenarios: [
    {
      id: "co-import",
      title: "Importing Your First Report",
      narration: `To get started, click Upload Report and select your bureau. You can upload P-D-F, C-S-V, H-T-M-L, or JSON files. The A-I parsing engine will automatically extract account names, balances, payment history, status codes, and dates. Once parsed, your accounts appear in the dashboard with visual breakdowns by status and account type.`,
      steps: [
        "Click 'Upload Report' or use the Credit Report Importer",
        "Select the bureau (Equifax, Experian, or TransUnion)",
        "Upload your file — P-D-F, C-S-V, H-T-M-L, or JSON accepted",
        "Wait for A-I parsing to extract account data",
        "Review your accounts in the summary cards and table",
      ],
      pitfall: {
        title: "Using P-D-F Scans Instead of Digital Downloads",
        narration: `Scanned P-D-F images have much lower parsing accuracy than digitally-downloaded reports. Always download your report directly from the bureau website rather than scanning a printed copy. Digital P-D-Fs contain selectable text that the A-I can read accurately. If you must use a scanned copy, try the H-T-M-L format instead for better results.`,
      },
    },
    {
      id: "co-analyze",
      title: "Reading Your Credit Dashboard",
      narration: `Once your accounts are imported, the dashboard shows four key metrics: total accounts, total balance, monthly payment obligations, and negative account count. The pie chart breaks down account statuses — current, collection, charge-off, late, paid, and closed. The bar chart shows your balance distribution by account type. Use these visuals to quickly spot patterns and prioritize which accounts need attention first.`,
      steps: [
        "Check the four summary cards at the top",
        "Review the pie chart for status distribution",
        "Check the bar chart for balance by account type",
        "Look at the accounts table for detailed information",
        "Note any negative accounts that need dispute action",
      ],
    },
    {
      id: "co-pathway",
      title: "Following the Credit Repair Pathway",
      narration: `The Credit Repair Pathway guides you through 10 steps across 5 phases: Gather, Analyze, Dispute, Track, and Rebuild. Each step includes detailed instructions, pro tips, and action buttons that navigate directly to the relevant tool. Check off steps as you complete them — your progress is saved automatically. This structured approach ensures you do not miss any critical steps in the credit repair process.`,
      steps: [
        "Review the 5 phases of the Credit Repair Pathway",
        "Start with Phase 1: Gather your credit reports",
        "Complete each step in order for best results",
        "Use action buttons to jump to the relevant tool",
        "Track your progress as you complete each step",
      ],
    },
  ],
};

export const metro2ScannerTTS: TabTTSConfig = {
  overview: `Welcome to the Metro 2 Risk Scanner. This tool analyzes every account on your credit report against Metro 2 data reporting standards — the format that creditors use to report to bureaus. It detects inconsistencies like incorrect dates of first delinquency, charge-offs reported as open, balance errors on paid accounts, and re-aged accounts. Each finding includes the specific Metro 2 section violated and a recommended dispute action.`,
  scenarios: [
    {
      id: "m2-scan",
      title: "Running a Full Scan",
      narration: `The scanner automatically checks all imported credit accounts against 7 key Metro 2 rules. It flags issues in three severity levels: high, medium, and low. High severity items like missing date of first delinquency or re-aged accounts are the most impactful to dispute first. The summary cards show your total accounts scanned and a breakdown by severity level.`,
      steps: [
        "Ensure you have uploaded credit reports in the Credit Overview tab",
        "Open the Metro 2 Scanner tab to see results automatically",
        "Review the severity breakdown: high, medium, and low counts",
        "Examine each flagged item in the detailed table",
        "Note the Metro 2 principle cited for each issue",
      ],
      pitfall: {
        title: "Ignoring Medium Severity Findings",
        narration: `Many users focus only on high severity items and ignore medium findings like balance inconsistencies on paid accounts. While each individual medium issue may seem minor, they collectively impact your credit profile. A paid account still showing a balance can suppress your score by 10 to 20 points. Address all findings systematically, starting with high severity but not skipping mediums.`,
      },
    },
    {
      id: "m2-interpret",
      title: "Understanding Metro 2 Violations",
      narration: `Each flagged item shows the Metro 2 section that was violated. Section 6.14 covers date of first delinquency. Section 8.1 covers charge-off status codes. Section 6.4 covers balance reporting. Section 8.8 covers transfer protocols. Section 6.2 covers post-closure reporting. Section 10.1 covers dispute notation codes. Understanding these sections helps you write more effective dispute letters that cite specific regulatory standards.`,
      steps: [
        "Click on any flagged item to see the full Metro 2 reference",
        "Read the principle column for the exact section number",
        "Use the recommended action as a starting point for disputes",
        "Cross-reference with the Dispute Manager to create formal letters",
        "Track which violations get resolved after disputes",
      ],
    },
  ],
};

export const disputeManagerTTS: TabTTSConfig = {
  overview: `Welcome to the Dispute Manager. This is your complete dispute preparation and tracking system. It includes three tools: the e-OSCAR Pipeline for structured dispute workflows, the Letter Generator for F-C-R-A compliant dispute letters, and direct links to each bureau's online dispute portal. You can create disputes, generate legally-formatted letters, track submission dates, and monitor the 30-day investigation timer required under the Fair Credit Reporting Act.`,
  scenarios: [
    {
      id: "dm-pipeline",
      title: "Using the e-OSCAR Pipeline",
      narration: `The e-OSCAR Pipeline walks you through the dispute process step by step. Start by selecting accounts with Metro 2 issues, then choose your dispute reasons, generate the appropriate letter type, and track submissions. The pipeline supports 5 letter types: Initial Dispute under Section 611, Method of Verification, Debt Validation under Section 809, Intent to Sue, and C-F-P-B Complaint. Each letter is formatted with proper legal language and includes all required elements.`,
      steps: [
        "Open the e-OSCAR Pipeline tab",
        "Select the account and bureau to dispute",
        "Choose the appropriate dispute reason",
        "Select the letter type based on your situation",
        "Generate and review the letter content",
        "Mark as submitted and note the date",
      ],
      pitfall: {
        title: "Sending Multiple Dispute Types Simultaneously",
        narration: `A common mistake is sending an Initial Dispute letter and a Debt Validation letter to the same bureau at the same time. This confuses the process and can weaken your legal standing. Follow the proper sequence: start with an Initial Dispute, wait 30 days for a response, then escalate to Method of Verification if the item is verified but you believe it is still inaccurate. Only use Intent to Sue or C-F-P-B Complaint letters after the standard process has been exhausted.`,
      },
    },
    {
      id: "dm-online",
      title: "Filing Online Bureau Disputes",
      narration: `The Letter Generator tab includes direct links to each bureau's online consumer dispute portal: Equifax, Experian, and TransUnion. Online disputes are processed faster, typically within 15 to 20 days, but they offer less documentation compared to certified mail disputes. For straightforward factual errors, online disputes work well. For complex Metro 2 violations, certified mail with supporting documentation is recommended.`,
      steps: [
        "Go to the Letter Generator tab",
        "Click the bureau link to open their dispute portal",
        "Create an account or log in to the bureau site",
        "Follow the portal's dispute submission process",
        "Save your confirmation number and return to the Dispute Manager",
        "Create a matching dispute record to track the 30-day timer",
      ],
    },
    {
      id: "dm-tracking",
      title: "Tracking Dispute Timelines",
      narration: `Every submitted dispute starts a 30-day investigation timer under the F-C-R-A. The All Disputes tab shows each dispute's status — draft, submitted, resolved, or denied — along with a countdown timer. If a bureau does not respond within 30 days, the disputed item must be removed from your report. The system also generates pie charts showing your dispute status distribution and breakdown by bureau.`,
      steps: [
        "Switch to the All Disputes tab to see all tracked disputes",
        "Check the timer column for days remaining on each dispute",
        "Follow up on disputes with 5 or fewer days left",
        "Update status when you receive bureau responses",
        "Use the charts to monitor your overall dispute progress",
      ],
      pitfall: {
        title: "Not Documenting Bureau Responses",
        narration: `When a bureau responds to your dispute, save every piece of correspondence — email confirmations, letters, and updated reports. If the item is verified but you believe it is still inaccurate, you will need this documentation for escalation. Without a paper trail, you cannot prove the bureau failed to conduct a reasonable investigation, which is the basis for F-C-R-A violation claims. Update each dispute record in the system with the response date and outcome.`,
      },
    },
  ],
};

export const fundingReadinessTTS: TabTTSConfig = {
  overview: `Welcome to the Funding Readiness Score. This proprietary scoring model evaluates your ability to qualify for agency funding on a scale of 0 to 100. It weighs six critical factors: payment history, credit utilization, negative accounts, credit age, business credit readiness, and debt-to-income ratio. The radar chart provides a visual breakdown so you can see exactly where to focus your improvement efforts.`,
  scenarios: [
    {
      id: "fr-score",
      title: "Understanding Your Score",
      narration: `Your Funding Readiness Score combines six weighted factors into a single number. Payment history carries the heaviest weight at 25 percent, followed by credit utilization at 20 percent. Negative accounts, credit age, and business credit readiness each weigh 15 percent. Debt-to-income rounds out the score at 10 percent. A score above 75 is considered Strong and means you are likely ready to apply for funding. Between 50 and 74 is Moderate, meaning some areas need improvement. Below 50 means significant work is needed before applying.`,
      steps: [
        "Review your current composite score and rating",
        "Check the radar chart for factor-by-factor breakdown",
        "Identify the weakest factor on the radar chart",
        "Read the improvement recommendations below the sliders",
        "Save your score to track progress over time",
      ],
      pitfall: {
        title: "Optimizing One Factor While Ignoring Others",
        narration: `Some users focus entirely on reducing credit utilization while ignoring negative accounts or business credit readiness. The scoring model is designed to reward balanced improvement. Going from 35 percent utilization to 25 percent helps, but if you have 5 negative accounts dragging down another factor by 75 points, that is where your effort will have the most impact. Use the radar chart to find your lowest-scoring factor and address that first.`,
      },
    },
    {
      id: "fr-simulate",
      title: "Simulating Score Improvements",
      narration: `Use the slider controls to simulate how changes to each factor would affect your score. For example, slide the credit utilization down from 35 to 20 percent and watch your score jump. Try reducing negative accounts from 4 to 1 and see the impact. This lets you prioritize which actions will give you the biggest score improvement before you spend time and money on them. It is a planning tool, not just a scorecard.`,
      steps: [
        "Adjust each slider to simulate potential improvements",
        "Watch the composite score update in real time",
        "Note which factor changes have the biggest impact",
        "Set realistic improvement targets based on your simulation",
        "Create an action plan targeting highest-impact factors first",
      ],
    },
  ],
};

export const businessCreditTTS: TabTTSConfig = {
  overview: `Welcome to the Business Credit Builder. This module provides a structured roadmap for establishing business credit that is separate from your personal credit. The roadmap covers five phases: Entity Formation, E-I-N and Tax Setup, Banking, Vendor Tradelines, and Credit Bureau Registration. Each step includes specific actions, and your progress is saved as you check off completed items.`,
  scenarios: [
    {
      id: "bc-foundation",
      title: "Building Your Foundation",
      narration: `The first three phases — Entity Formation, E-I-N and Tax Setup, and Banking — establish the legal and financial foundation for your business credit profile. You need an L-L-C or Corporation, an E-I-N from the I-R-S, a dedicated business bank account, and a business credit card. These are prerequisites before any vendor will extend you a tradeline. Complete these steps in order, as each one depends on the previous.`,
      steps: [
        "Form your L-L-C or Corporation with your state",
        "Create an Operating Agreement and file Articles of Organization",
        "Obtain an E-I-N from the I-R-S (free online application)",
        "Register for a State Tax I-D",
        "Open a dedicated business bank account",
        "Apply for a business credit card",
      ],
      pitfall: {
        title: "Using Personal Bank Accounts for Business",
        narration: `One of the most damaging mistakes is running business transactions through your personal bank account. This pierces the corporate veil, meaning your personal assets lose their L-L-C protection. It also makes it impossible to build a separate business credit profile because lenders and vendors see commingled funds as a sign of an unstable business. Open a dedicated business bank account before doing anything else, and never mix personal and business expenses.`,
      },
    },
    {
      id: "bc-tradelines",
      title: "Establishing Vendor Tradelines",
      narration: `Vendor tradelines are the backbone of your business credit score. Start with Net-30 accounts from vendors like Uline, Grainger, and Quill — these are known to report to business credit bureaus. Make purchases and pay your invoices on time or early. After 3 to 6 months of positive payment history, your D-U-N-S score with Dun and Bradstreet will begin to build. You need at least 3 reporting tradelines to generate a meaningful business credit score.`,
      steps: [
        "Get your D-U-N-S Number from Dun and Bradstreet (free)",
        "Apply for Net-30 accounts with 3 reporting vendors",
        "Make small purchases on each account monthly",
        "Pay every invoice on time or early",
        "Register with Experian Business and Equifax Business",
        "Set up business credit monitoring to track your progress",
      ],
      pitfall: {
        title: "Applying for Too Many Tradelines at Once",
        narration: `Applying for 5 or more vendor accounts in the same week can trigger fraud alerts and result in denials. Space your applications 2 to 3 weeks apart. Start with the easiest vendors to get approved — Uline and Quill are known for approving new businesses with minimal credit history. Once you have 2 to 3 active tradelines reporting for 3 months, you can apply for more competitive vendor accounts and eventually business lines of credit.`,
      },
    },
  ],
};
