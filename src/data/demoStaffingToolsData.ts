/**
 * Demo data, scenarios, examples, and pitfalls for the Staffing Tools page.
 * Used when Demo Mode is active to populate all four tabs with realistic data.
 */

export const STAFFING_TOOLS_TTS_SCRIPT = `Welcome to the Staffing Tools hub. This page brings together four critical workforce tools every Ohio I-D-D agency needs.

First, the Position Template Library gives you pre-built job descriptions for every role in your agency, from D-S-Ps to Program Directors. Each template includes responsibilities, requirements, certifications, and pay ranges. Use these to create consistent, compliant job postings that attract quality candidates.

Second, the Salary Benchmark Calculator compares your current wages against market data. You'll see where each role falls on the pay spectrum, below market, competitive, or above. This helps you make data-driven decisions about raises and budget allocation.

Third, the Competitor Offer Comparison tool lets you stack your total compensation package against what competitors are offering. It goes beyond hourly wages to include benefits, P-T-O, signing bonuses, and perks. Many agencies discover they're losing staff not because of wages, but because of missing benefits.

Fourth, the Knowledge Loss Calculator puts a dollar figure on what turnover actually costs your agency. When experienced staff leave, they take critical knowledge with them, leading to rework, slow onboarding, and audit gaps.

Now let's talk about common scenarios and pitfalls.

Scenario one: The reactive hiring trap. Your best D-S-P gives two weeks notice. You scramble to post a job ad, but you don't have a template ready. The posting is vague, attracts unqualified applicants, and the position sits open for 6 weeks. Meanwhile, remaining staff burn out covering shifts. The fix: maintain ready-to-post templates for every role using the Position Template Library.

Scenario two: The silent wage gap. You haven't checked market rates in 2 years. Your D-S-Ps are making $15 an hour while the gas station down the street pays $16. Staff leave for seemingly small differences because they don't see a path forward. Use the Salary Benchmark tool quarterly to stay competitive.

Scenario three: The benefits blind spot. A competitor offers health insurance and you don't. Even though your hourly rate is $2 higher, the total compensation value is $6,000 less per year. The Competitor Comparison tool reveals these hidden gaps.

Scenario four: The knowledge drain. Your most experienced house manager retires after 15 years. She knew every individual's preferences, every doctor's quirks, every medication timing trick. None of it was documented. The Knowledge Loss Calculator shows this could cost your agency $40,000 or more in rework, training, and audit penalties.

Key pitfalls to avoid. First, don't set wages and forget them. Market rates shift every year. Second, don't ignore total compensation. Staff compare packages, not just hourly rates. Third, don't wait for turnover to start planning. Build templates, benchmark wages, and document knowledge before you need to. Fourth, don't assume your competitors aren't improving. Check offers at least twice a year.

Use these tools together for maximum impact. Start with position templates, benchmark the wages, compare against competitors, and calculate what knowledge loss is costing you today.`;

export const STAFFING_TOOLS_SCENARIOS = [
  {
    title: "The Reactive Hiring Trap",
    description: "Your best DSP gives two weeks' notice. No job template exists. You post a vague ad, attract poor candidates, and the role sits open 6 weeks while staff burn out covering shifts.",
    example: "A Group Home lost 3 DSPs in one quarter. Without templates, each posting was different — inconsistent requirements meant unqualified hires who left within 90 days.",
    pitfall: "Never maintain job descriptions only in your head or in old Word docs nobody can find. Use the Position Template Library to keep ready-to-post templates for every role.",
    fix: "Build templates for all roles before you need them. Review quarterly. Export as PDF for instant posting.",
  },
  {
    title: "The Silent Wage Gap",
    description: "You haven't benchmarked wages in 2 years. Your DSPs earn $15/hr while a nearby gas station pays $16/hr. Staff leave for seemingly small differences because they see no growth path.",
    example: "An Adult Day program discovered they were paying Med Admins $2.50/hr below market median. After adjusting to the 50th percentile, turnover dropped from 55% to 28% in one year.",
    pitfall: "Don't rely on 'gut feel' or what you paid last year. Wage markets shift annually — especially post-pandemic in direct care roles.",
    fix: "Run the Salary Benchmark Calculator quarterly. Focus on roles with the highest turnover first.",
  },
  {
    title: "The Benefits Blind Spot",
    description: "A competitor offers health insurance and you don't. Even though your hourly rate is $2 higher, your total compensation is $6,000/year less. Staff compare packages, not just paychecks.",
    example: "Ohio Community Living offered $17/hr + health insurance + tuition reimbursement. A competing agency paid $19.50/hr with no benefits. OCL's total comp was $8,500 higher annually — and their retention proved it.",
    pitfall: "Don't focus only on the hourly rate. PTO, health insurance, retirement, and flexibility each carry real dollar value that staff weigh in their decisions.",
    fix: "Use Competitor Offer Comparison to see your total package value vs. others. Add one meaningful benefit per year.",
  },
  {
    title: "The Knowledge Drain",
    description: "Your most experienced house manager retires after 15 years. She knew every individual's preferences, every doctor's quirks, every medication timing trick. None of it was documented.",
    example: "When a 12-year ICF supervisor left, the agency received 3 citations in the next survey for documentation gaps she had always caught. Total cost: $18,000 in corrective actions plus $45,000 in rework over 6 months.",
    pitfall: "Tribal knowledge — undocumented processes, informal training, relationship-based workarounds — walks out the door every time an experienced employee leaves.",
    fix: "Run the Knowledge Loss Calculator to see your exposure. Then prioritize documenting critical processes and cross-training staff.",
  },
];

export const STAFFING_TOOLS_PITFALLS = [
  {
    title: "Set-and-Forget Wages",
    description: "Setting wages once and never revisiting them. Market rates shift every year, especially in direct care.",
    tip: "Benchmark wages at least annually. Set calendar reminders for quarterly reviews of your highest-turnover roles.",
  },
  {
    title: "Ignoring Total Compensation",
    description: "Comparing only hourly rates when staff compare entire packages — benefits, PTO, flexibility, growth opportunities.",
    tip: "Calculate your total compensation value and share it with staff during reviews. Many don't realize the full value of their package.",
  },
  {
    title: "Waiting for Crisis",
    description: "Only building job descriptions, benchmarking wages, or documenting knowledge after a key employee has already left.",
    tip: "Prevention is 10x cheaper than reaction. Build templates, benchmark wages, and document knowledge before you lose people.",
  },
  {
    title: "Assuming Competitors Stand Still",
    description: "Not checking what other agencies and even non-care employers are offering. A gas station raising wages to $16/hr affects your $15/hr DSP retention.",
    tip: "Check competitor offers at least twice a year. Include non-traditional competitors like retail and food service in your analysis.",
  },
  {
    title: "Underestimating Onboarding Cost",
    description: "Thinking 'we'll figure it out' when a new hire starts. Unstructured onboarding extends time-to-productivity by 40-80 hours per hire.",
    tip: "Use position templates as onboarding guides. Each template's responsibilities and certifications become a new-hire checklist.",
  },
  {
    title: "Losing Employer Partnerships",
    description: "Job coaches leave and take employer relationships with them. The new coach starts from scratch, and placement rates drop for months.",
    tip: "Document all employer contacts, preferences, and site-specific accommodations in a shared system — not just in one person's head.",
  },
];

// Vocational Habilitation-specific scenarios for staffing tools
export const VOC_HAB_STAFFING_SCENARIOS = [
  {
    title: "The Job Coach Turnover Spiral",
    description: "Your lead job coach quits and takes three employer relationships with her. Participants lose their placements because no one knows the site-specific accommodations or employer expectations.",
    example: "A Voc-Hab agency lost its only CESP-certified job coach. Three participants were pulled from job sites within 2 weeks because the replacement couldn't replicate the coaching strategies. Two employers declined to continue the partnership.",
    pitfall: "Never let employer relationships live in one person's head. Document every site, every accommodation, every employer preference in a shared system.",
    fix: "Use the Knowledge Loss Calculator to quantify your exposure. Cross-train at least two coaches per employer site. Maintain an Employer Partnership Database with contact info, site protocols, and participant accommodations.",
  },
  {
    title: "The Funding Gap Trap",
    description: "You hire job coaches at $16/hr but OOD reimbursement only covers $14.50/hr for discovery services. The gap erodes your margins month after month until you can't afford to keep staff.",
    example: "An agency ran vocational discovery at a loss for 8 months before realizing the OOD rate didn't cover their fully-loaded labor cost. They had to cut a position and reduce participant capacity by 40%.",
    pitfall: "Don't set wages without mapping them against your actual reimbursement rates per service code. Voc-Hab has different rates for discovery, job development, and job coaching.",
    fix: "Use the Salary Benchmark Calculator alongside your billing rate card. Ensure every role's fully-loaded cost (wages + benefits + overhead) is below your average reimbursement rate.",
  },
  {
    title: "The Certification Credential Gap",
    description: "You post a Benefits Counselor role but can't find anyone with CWIC certification in your county. The position sits open for 4 months while participants miss out on benefits planning.",
    example: "A rural Ohio Voc-Hab provider needed a CWIC-certified Benefits Counselor but the nearest certified professional was 90 miles away. They eventually hired an uncertified candidate and paid $3,500 for CWIC training — a 6-month investment before the role was fully productive.",
    pitfall: "Don't wait until you need a specialized credential to start developing your pipeline. CESP, CRC, and CWIC certifications take months to obtain.",
    fix: "Use the Position Template Library to identify certification requirements early. Budget for training existing staff toward specialized credentials before vacancies occur.",
  },
  {
    title: "The Placement Rate Pressure",
    description: "Your county board SSA is tracking your competitive integrated employment placement rate. Two experienced job developers leave, and your rate drops from 65% to 30% in one quarter.",
    example: "After losing two senior job developers, a Voc-Hab agency's placement rate cratered. The county board flagged them for performance review, threatening their referral pipeline. It took 9 months and $28,000 in recruiting and training costs to rebuild.",
    pitfall: "Employment outcome metrics are directly tied to your referral pipeline. When experienced staff leave, your outcomes suffer immediately and your reputation follows.",
    fix: "Run the Knowledge Loss Calculator to see the true cost of losing job developers. Cross-train all employment staff on key employer relationships and document placement strategies.",
  },
];

// Vocational Habilitation-specific pitfalls
export const VOC_HAB_STAFFING_PITFALLS = [
  {
    title: "Ignoring OOD Rate Changes",
    description: "Opportunities for Ohioans with Disabilities updates reimbursement rates periodically. Not adjusting your wage structure to match can create unsustainable funding gaps.",
    tip: "Review OOD and Medicaid waiver rate schedules annually. Adjust your salary benchmarks to maintain at least a 15% margin above fully-loaded labor costs.",
  },
  {
    title: "One-Coach-Per-Site Risk",
    description: "Assigning only one job coach per employer site means any absence — sick day, vacation, or resignation — disrupts the participant and the employer relationship.",
    tip: "Cross-train at least two coaches per high-volume site. Schedule periodic 'shadow shifts' so backup coaches stay familiar with each location.",
  },
  {
    title: "Skipping Discovery Documentation",
    description: "Not documenting vocational discovery findings properly leads to repeated assessments, wasted hours, and delayed placements when staff turn over.",
    tip: "Use standardized discovery portfolios that any staff member can pick up. Include interests, strengths, environmental preferences, and employer match criteria.",
  },
  {
    title: "Neglecting Employer Onboarding",
    description: "Bringing new employers on board without proper education about supported employment leads to frustration, failed placements, and burned bridges.",
    tip: "Create an Employer Orientation packet covering natural supports, accommodation basics, and your agency's coaching process. Track it in your Position Template Library.",
  },
  {
    title: "Undervaluing Benefits Counseling",
    description: "Not investing in CWIC-certified staff means participants fear losing SSI/SSDI benefits and resist employment — undermining your entire program's outcomes.",
    tip: "Budget for at least one CWIC certification per agency. The ROI is direct: participants who understand benefits are 3x more likely to accept and maintain employment.",
  },
];
