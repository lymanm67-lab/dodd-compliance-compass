// Succession Planning Data - Assessments, Scenarios, Forms & Templates

export interface SuccessionScenario {
  id: string;
  title: string;
  situation: string;
  choices: {
    id: string;
    text: string;
    isCorrect: boolean;
    explanation: string;
  }[];
  points: number;
  keyTakeaway: string;
}

export interface SuccessionCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  scenarios: SuccessionScenario[];
  maxPoints: number;
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: {
    value: number;
    label: string;
  }[];
}

export interface SuccessionForm {
  id: string;
  title: string;
  description: string;
  category: "assessment" | "checklist" | "template" | "form";
  content: string;
}

// Succession Readiness Assessment Questions
export const SUCCESSION_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "sa-1",
    question: "How documented are your agency's operational processes?",
    options: [
      { value: 1, label: "Not documented - operations depend on institutional knowledge" },
      { value: 2, label: "Partially documented - some processes have written guides" },
      { value: 3, label: "Mostly documented - most key processes are written" },
      { value: 4, label: "Fully documented - comprehensive operations manual exists" },
    ],
  },
  {
    id: "sa-2",
    question: "Do you have a potential successor identified?",
    options: [
      { value: 1, label: "No - haven't considered succession" },
      { value: 2, label: "Maybe - have some candidates in mind but not discussed" },
      { value: 3, label: "Partially - have discussed with potential successor(s)" },
      { value: 4, label: "Yes - successor identified and being developed" },
    ],
  },
  {
    id: "sa-3",
    question: "What is the state of your compliance history?",
    options: [
      { value: 1, label: "Significant issues - multiple unresolved citations" },
      { value: 2, label: "Some issues - occasional citations with POCs in progress" },
      { value: 3, label: "Generally clean - minor findings resolved quickly" },
      { value: 4, label: "Excellent - clean surveys with no significant findings" },
    ],
  },
  {
    id: "sa-4",
    question: "How organized are your financial records?",
    options: [
      { value: 1, label: "Disorganized - financial records need significant work" },
      { value: 2, label: "Basic records - have statements but not well organized" },
      { value: 3, label: "Good records - organized financial statements available" },
      { value: 4, label: "Excellent - audited or reviewed statements, clean books" },
    ],
  },
  {
    id: "sa-5",
    question: "What is your staff retention and culture like?",
    options: [
      { value: 1, label: "High turnover - significant staffing challenges" },
      { value: 2, label: "Moderate turnover - typical for the industry" },
      { value: 3, label: "Good retention - stable core team with some turnover" },
      { value: 4, label: "Excellent retention - loyal, long-tenured staff team" },
    ],
  },
  {
    id: "sa-6",
    question: "How dependent is the agency on your personal relationships?",
    options: [
      { value: 1, label: "Highly dependent - I manage all key relationships" },
      { value: 2, label: "Somewhat dependent - most relationships go through me" },
      { value: 3, label: "Partially transferable - some staff have external relationships" },
      { value: 4, label: "Transferable - multiple staff maintain key relationships" },
    ],
  },
  {
    id: "sa-7",
    question: "Have you consulted with professionals about succession?",
    options: [
      { value: 1, label: "No - haven't discussed with anyone" },
      { value: 2, label: "Informally - talked with peers but not professionals" },
      { value: 3, label: "Initial consultation - met once with attorney or accountant" },
      { value: 4, label: "Active planning - working with advisors on succession plan" },
    ],
  },
  {
    id: "sa-8",
    question: "What is your timeline for succession/exit?",
    options: [
      { value: 1, label: "No timeline - haven't thought about it" },
      { value: 2, label: "Someday - vague idea of 5+ years" },
      { value: 3, label: "Medium-term - planning within 2-5 years" },
      { value: 4, label: "Near-term - actively planning within 1-2 years" },
    ],
  },
];

// Succession Scenarios by Category
export const SUCCESSION_SCENARIOS: SuccessionCategory[] = [
  {
    id: "leadership-transition",
    title: "Leadership Transition",
    description: "Scenarios about developing and transitioning to new leadership",
    icon: "Users",
    maxPoints: 30,
    scenarios: [
      {
        id: "lt-1",
        title: "Identifying Your Successor",
        situation: "You've decided to retire in 3 years. Your agency has a strong Program Manager who has been with you for 8 years and a newer but very talented Operations Director who joined 2 years ago. Both have expressed interest in leadership. How do you approach identifying your successor?",
        choices: [
          {
            id: "lt-1a",
            text: "Choose the Program Manager immediately based on tenure and announce them as your successor",
            isCorrect: false,
            explanation: "While tenure matters, immediately announcing a successor without evaluation can create resentment and may not identify the best candidate. It also removes the development opportunity of a structured evaluation process.",
          },
          {
            id: "lt-1b",
            text: "Develop a 12-18 month evaluation period with specific leadership development opportunities for both candidates",
            isCorrect: true,
            explanation: "This approach allows both candidates to demonstrate leadership potential while developing skills. It creates healthy competition, ensures you select the best fit, and gives the non-selected candidate time to decide their future.",
          },
          {
            id: "lt-1c",
            text: "Keep your succession plans private to avoid workplace disruption",
            isCorrect: false,
            explanation: "While confidentiality has its place, keeping succession plans completely secret can lead to uncertainty and may cause talented staff to leave if they don't see advancement opportunities.",
          },
          {
            id: "lt-1d",
            text: "Hire an external candidate instead to bring fresh perspective",
            isCorrect: false,
            explanation: "External candidates can be valuable, but immediately overlooking internal talent who have expressed interest damages morale and loses institutional knowledge. External searches should complement, not replace, internal development.",
          },
        ],
        points: 10,
        keyTakeaway: "Structured evaluation periods allow fair assessment while developing future leaders.",
      },
      {
        id: "lt-2",
        title: "Knowledge Transfer Challenge",
        situation: "You've selected your successor and have 18 months before retirement. Your successor is excellent operationally but lacks experience with County Board relationships and DODD interactions. What's your approach?",
        choices: [
          {
            id: "lt-2a",
            text: "Schedule monthly meetings to discuss your experiences and share contact information",
            isCorrect: false,
            explanation: "While sharing information is important, passive knowledge transfer through meetings alone doesn't build the relationships or hands-on experience needed for effective leadership.",
          },
          {
            id: "lt-2b",
            text: "Have your successor shadow you at all County Board and DODD meetings, gradually taking the lead over 12 months",
            isCorrect: true,
            explanation: "Graduated responsibility transfer builds real relationships and confidence. Starting with observation, moving to joint leadership, then independent management ensures effective handoff.",
          },
          {
            id: "lt-2c",
            text: "Provide written documentation of all contacts and processes and let them figure it out",
            isCorrect: false,
            explanation: "Documentation is valuable but insufficient for relationship-based work. External stakeholders need to meet and trust your successor before you leave.",
          },
          {
            id: "lt-2d",
            text: "Continue handling these relationships yourself since you're better at them",
            isCorrect: false,
            explanation: "This creates a dangerous dependency. If you're hit by a bus tomorrow, the agency would struggle. Effective succession requires transferring all key functions.",
          },
        ],
        points: 10,
        keyTakeaway: "Relationship-based knowledge requires hands-on transfer, not just documentation.",
      },
      {
        id: "lt-3",
        title: "Staff Communication About Transition",
        situation: "You've finalized succession plans and will announce next week. Some long-time staff have expressed concerns about changes under new leadership. How do you handle the announcement?",
        choices: [
          {
            id: "lt-3a",
            text: "Send an email announcement to minimize drama and let people process privately",
            isCorrect: false,
            explanation: "Email feels impersonal for major news. Staff deserve face-to-face communication for significant changes, and email doesn't allow for immediate questions or reassurance.",
          },
          {
            id: "lt-3b",
            text: "Have an all-staff meeting, introduce the transition plan, and schedule small group follow-ups for concerns",
            isCorrect: true,
            explanation: "Transparent communication with opportunity for dialogue builds trust. Small group follow-ups address concerns while preventing public negativity from spreading.",
          },
          {
            id: "lt-3c",
            text: "Meet individually with concerned staff first to get their buy-in before the general announcement",
            isCorrect: false,
            explanation: "While managing concerns is important, advance private meetings can create perception of favoritism and start rumors. Consistent messaging to all staff simultaneously is fairer.",
          },
          {
            id: "lt-3d",
            text: "Let your successor handle all communication about the transition since it's their future",
            isCorrect: false,
            explanation: "Your credibility and relationships with long-time staff are valuable. A joint announcement shows continuity and your endorsement of the successor.",
          },
        ],
        points: 10,
        keyTakeaway: "Transparent, face-to-face communication with follow-up opportunities builds trust during transitions.",
      },
    ],
  },
  {
    id: "selling-agency",
    title: "Selling Your Agency",
    description: "Scenarios about valuation, due diligence, and sale negotiations",
    icon: "DollarSign",
    maxPoints: 30,
    scenarios: [
      {
        id: "sa-1",
        title: "Buyer Due Diligence Findings",
        situation: "A buyer is interested in your agency and has completed initial due diligence. They've found that one of your 5 locations has had 3 citations in the past 2 years, though all POCs were accepted. They're asking for a price reduction. How do you respond?",
        choices: [
          {
            id: "sa-1a",
            text: "Agree to the price reduction immediately to keep the deal moving",
            isCorrect: false,
            explanation: "Immediate agreement suggests desperation and may lead to further demands. Completed POCs indicate the issues are resolved, which should be factored into your response.",
          },
          {
            id: "sa-1b",
            text: "Provide documentation showing all POCs were completed successfully and the location now has clean surveys",
            isCorrect: true,
            explanation: "Addressing findings with facts demonstrates transparency and that issues are resolved. A buyer who walks away from a well-documented explanation may not be the right buyer.",
          },
          {
            id: "sa-1c",
            text: "Refuse to discuss and threaten to end negotiations",
            isCorrect: false,
            explanation: "This aggressive approach damages the relationship and doesn't address legitimate concerns. Due diligence findings deserve professional responses.",
          },
          {
            id: "sa-1d",
            text: "Offer to exclude that location from the sale to simplify the deal",
            isCorrect: false,
            explanation: "Excluding a location based on resolved issues unnecessarily reduces your sale value. This suggests the issues are worse than they are.",
          },
        ],
        points: 10,
        keyTakeaway: "Address due diligence findings with documentation and facts rather than price concessions.",
      },
      {
        id: "sa-2",
        title: "Confidentiality Breach Risk",
        situation: "During sale negotiations, you learn that one of your DSPs has heard rumors that the agency is being sold. Staff morale could suffer if news spreads before a deal is finalized. What do you do?",
        choices: [
          {
            id: "sa-2a",
            text: "Call an immediate all-staff meeting to announce the potential sale and reassure staff",
            isCorrect: false,
            explanation: "Premature announcement before a deal is certain can cause unnecessary anxiety and may even tank the deal if staff leave before closing.",
          },
          {
            id: "sa-2b",
            text: "Ignore it and hope the rumors die down naturally",
            isCorrect: false,
            explanation: "Unchecked rumors often grow worse. Failing to address staff concerns can lead to resignations and operational issues that impact the sale.",
          },
          {
            id: "sa-2c",
            text: "Have a private conversation with the DSP to assess what they know and contain the spread while accelerating deal timeline",
            isCorrect: true,
            explanation: "Direct damage control addresses the immediate issue while respecting confidentiality. Understanding the source helps prevent future leaks.",
          },
          {
            id: "sa-2d",
            text: "Issue a written warning to the DSP for spreading rumors",
            isCorrect: false,
            explanation: "Punishing an employee for discussing workplace concerns can create legal issues and will definitely accelerate the rumor mill.",
          },
        ],
        points: 10,
        keyTakeaway: "Contain confidentiality breaches quickly through direct conversation, not public announcements or punishment.",
      },
      {
        id: "sa-3",
        title: "Competing Offers",
        situation: "You receive two offers for your agency. Offer A is 15% higher but from a large private equity firm that plans to consolidate multiple agencies. Offer B is from a local provider who promises to maintain your agency's culture and keep all staff. What factors should drive your decision?",
        choices: [
          {
            id: "sa-3a",
            text: "Take Offer A immediately - maximizing sale price is your primary obligation",
            isCorrect: false,
            explanation: "While price matters, it's not the only factor. The individuals you serve and your staff's futures are legitimate considerations that may affect your decision.",
          },
          {
            id: "sa-3b",
            text: "Take Offer B immediately - culture preservation is more important than money",
            isCorrect: false,
            explanation: "While culture matters, making a decision without negotiation or careful evaluation isn't prudent. You should explore both offers fully.",
          },
          {
            id: "sa-3c",
            text: "Negotiate with both buyers to understand their specific plans for staff, individuals, and operations before deciding",
            isCorrect: true,
            explanation: "Understanding each buyer's detailed plans allows informed decision-making. You may find Offer A includes staff retention guarantees, or negotiate Offer B higher.",
          },
          {
            id: "sa-3d",
            text: "Reject both and wait for a better offer that combines high price with culture preservation",
            isCorrect: false,
            explanation: "The perfect buyer may never materialize. Rejecting solid offers based on ideal scenarios can leave you with no deal at all.",
          },
        ],
        points: 10,
        keyTakeaway: "Evaluate all offers based on multiple factors including staff impact, individual welfare, and price.",
      },
    ],
  },
  {
    id: "closure-planning",
    title: "Agency Closure",
    description: "Scenarios about responsible agency closure and individual transitions",
    icon: "Building2",
    maxPoints: 30,
    scenarios: [
      {
        id: "cp-1",
        title: "Individual Transition Priority",
        situation: "You've decided to close your agency due to financial difficulties. You serve 12 individuals across two homes. A provider has offered to take 8 of them immediately, but can't take 4 individuals with higher support needs. DODD requires 90-day notice. What's your priority?",
        choices: [
          {
            id: "cp-1a",
            text: "Accept the offer for 8 individuals immediately and figure out the other 4 later",
            isCorrect: false,
            explanation: "While accepting placements is positive, prioritizing easier transitions may leave individuals with higher needs without adequate planning time.",
          },
          {
            id: "cp-1b",
            text: "Decline all placements until you find a provider who can take everyone together",
            isCorrect: false,
            explanation: "Finding a single provider for 12 individuals with varying needs is unlikely. This approach risks running out of time before your closure date.",
          },
          {
            id: "cp-1c",
            text: "Work with SSAs to prioritize finding placements for the 4 higher-need individuals first while maintaining services",
            isCorrect: true,
            explanation: "Individuals with complex needs typically take longer to place. Prioritizing their transition while maintaining services for all ensures everyone has adequate planning time.",
          },
          {
            id: "cp-1d",
            text: "Ask DODD for an extension since 90 days isn't enough time",
            isCorrect: false,
            explanation: "Extensions aren't guaranteed and may not address the underlying challenge. Proactive planning within the timeline is more reliable.",
          },
        ],
        points: 10,
        keyTakeaway: "Prioritize transitions for individuals with complex needs who typically take longer to place.",
      },
      {
        id: "cp-2",
        title: "Staff Retention During Closure",
        situation: "You've announced closure in 90 days. Your best DSPs are getting job offers from other providers, but you need staff to maintain quality care until all individuals are transitioned. Two key staff members just gave notice to start new jobs in 2 weeks. How do you respond?",
        choices: [
          {
            id: "cp-2a",
            text: "Tell them they must stay for 90 days or lose their good reference",
            isCorrect: false,
            explanation: "Threatening staff creates a hostile environment and may violate employment law. Staff have the right to seek new employment when their jobs are ending.",
          },
          {
            id: "cp-2b",
            text: "Offer retention bonuses for staff who stay through the closure process",
            isCorrect: true,
            explanation: "Financial incentives aligned with operational needs help retain critical staff. Bonuses paid at closure ensure staff stay through the transition.",
          },
          {
            id: "cp-2c",
            text: "Let them go and handle transitions with remaining staff",
            isCorrect: false,
            explanation: "Losing experienced staff during closure increases risk to individuals and remaining staff. The cost of retention bonuses is usually less than transition failures.",
          },
          {
            id: "cp-2d",
            text: "Match their job offers so they don't have to leave",
            isCorrect: false,
            explanation: "While generous, matching offers for ongoing employment you can't provide isn't sustainable. Retention bonuses tied to closure completion are more appropriate.",
          },
        ],
        points: 10,
        keyTakeaway: "Retention bonuses tied to successful closure completion incentivize staff to stay.",
      },
      {
        id: "cp-3",
        title: "Record Retention Responsibilities",
        situation: "Your agency has closed and all individuals have transitioned. You have 15 years of individual records, financial documents, and HR files. Your lease on the office ends in 30 days. What do you do with the records?",
        choices: [
          {
            id: "cp-3a",
            text: "Transfer all individual records to their new providers and shred everything else",
            isCorrect: false,
            explanation: "While transferring individual records is correct, you have ongoing record retention requirements. Shredding all other records violates legal requirements.",
          },
          {
            id: "cp-3b",
            text: "Arrange secure storage for records according to retention requirements (7+ years for most) and transfer current individual records to new providers",
            isCorrect: true,
            explanation: "Ohio and federal regulations require record retention. Individual records go with the individuals while business records must be securely maintained.",
          },
          {
            id: "cp-3c",
            text: "Store everything in your personal garage to save money",
            isCorrect: false,
            explanation: "Home storage doesn't meet security and confidentiality requirements for protected health information and personnel records.",
          },
          {
            id: "cp-3d",
            text: "Upload everything to a cloud service and dispose of physical records",
            isCorrect: false,
            explanation: "While digital storage can be appropriate, not all cloud services meet HIPAA requirements. Additionally, some original documents may need to be retained.",
          },
        ],
        points: 10,
        keyTakeaway: "Record retention requirements continue after closure - plan for secure, compliant storage.",
      },
    ],
  },
];

// Succession Forms and Templates
export const SUCCESSION_FORMS: SuccessionForm[] = [
  {
    id: "form-succession-readiness",
    title: "Succession Readiness Assessment",
    description: "Evaluate your agency's readiness for ownership transition",
    category: "assessment",
    content: `SUCCESSION READINESS ASSESSMENT

Agency Name: [AGENCY NAME]
Assessment Date: [DATE]
Completed By: [YOUR NAME]

SECTION 1: DOCUMENTATION READINESS

1. Operations Manual
   □ Comprehensive operations manual exists
   □ All policies and procedures documented
   □ Manual reviewed within last 12 months
   □ Staff know where to find documentation
   Current Status: [Describe current state]

2. Financial Documentation
   □ 3+ years of financial statements available
   □ Financial statements audited or reviewed
   □ Chart of accounts documented
   □ Billing procedures documented
   Current Status: [Describe current state]

3. Compliance Documentation
   □ All certifications current and filed
   □ Survey results and POCs organized
   □ Training records complete and accessible
   □ Background check documentation current
   Current Status: [Describe current state]

SECTION 2: PEOPLE READINESS

4. Leadership Development
   □ Potential successors identified
   □ Leadership training provided
   □ Decision-making authority delegated
   □ External relationships being transferred
   Current Status: [Describe current state]

5. Staff Stability
   Average tenure: [X] years
   Turnover rate: [X]%
   Key positions filled: Yes / No
   Staff satisfaction level: High / Medium / Low

6. Relationship Transfer
   □ Staff introduced to County Board contacts
   □ MCO relationships documented
   □ SSA relationships transferred
   □ Family contact relationships shared

SECTION 3: BUSINESS READINESS

7. Contract Review
   □ All contracts identified and filed
   □ Assignment clauses reviewed
   □ Notification requirements documented
   □ Termination provisions understood

8. Legal/Tax Planning
   □ Consulted with business attorney
   □ Consulted with accountant
   □ Entity structure reviewed
   □ Tax implications understood

SECTION 4: ACTION PLAN

Based on this assessment, the following actions are needed:

Priority 1 (Immediate - within 30 days):
1. [Action item]
2. [Action item]
3. [Action item]

Priority 2 (Short-term - within 90 days):
1. [Action item]
2. [Action item]
3. [Action item]

Priority 3 (Medium-term - within 6 months):
1. [Action item]
2. [Action item]
3. [Action item]

Target Succession Date: [DATE]
Assessment Reviewed By: [NAME]
Date: [DATE]`,
  },
  {
    id: "form-transition-checklist",
    title: "Leadership Transition Checklist",
    description: "Comprehensive checklist for internal succession transitions",
    category: "checklist",
    content: `LEADERSHIP TRANSITION CHECKLIST

Agency Name: [AGENCY NAME]
Outgoing Leader: [NAME]
Incoming Leader: [NAME]
Transition Period: [START DATE] to [END DATE]

PHASE 1: PREPARATION (12-24 Months Before)

Documentation & Systems
□ Update operations manual completely
□ Document all recurring tasks and responsibilities
□ Create contact database with relationship notes
□ Organize all passwords and access credentials
□ Review and update all job descriptions

Financial Preparation
□ Ensure clean financial records for 3+ years
□ Document all billing procedures
□ Review all contracts for assignment provisions
□ Consult with accountant on tax implications
□ Prepare financial summary for successor

Compliance Preparation
□ Resolve any outstanding citations
□ Complete all overdue training
□ Update all certifications
□ Organize compliance files
□ Document DODD notification requirements

PHASE 2: DEVELOPMENT (6-12 Months Before)

Successor Development
□ Identify specific skill gaps
□ Create development plan with milestones
□ Assign increasing responsibilities
□ Introduce to external stakeholders
□ Provide leadership coaching/training

Knowledge Transfer
□ Schedule regular transfer meetings
□ Shadow all key meetings and activities
□ Transfer key relationships
□ Document institutional knowledge
□ Practice decision-making scenarios

Stakeholder Communication
□ Develop communication plan
□ Meet with key stakeholders individually
□ Prepare staff announcement
□ Brief County Board contacts
□ Notify DODD as required

PHASE 3: EXECUTION (0-6 Months)

Formal Transition
□ Announce transition to all stakeholders
□ Transfer signing authority
□ Update all contracts and agreements
□ Transfer professional memberships
□ Update insurance policies

Operational Handoff
□ Successor leads all meetings
□ Transfer all active projects
□ Complete final knowledge transfer sessions
□ Address any remaining questions
□ Establish ongoing consultation availability

Post-Transition Support
□ Define availability for questions
□ Establish check-in schedule (monthly, then quarterly)
□ Identify emergency contact situations
□ Plan formal exit date
□ Celebrate successful transition

NOTES:
[Add notes as transition progresses]

Completed By: _________________ Date: _________
Reviewed By: __________________ Date: _________`,
  },
  {
    id: "form-selling-preparation",
    title: "Agency Sale Preparation Checklist",
    description: "Prepare your agency for sale with this comprehensive checklist",
    category: "checklist",
    content: `AGENCY SALE PREPARATION CHECKLIST

Agency Name: [AGENCY NAME]
Owner(s): [NAME(S)]
Target Sale Timeline: [DATE RANGE]

SECTION 1: FINANCIAL PREPARATION

□ Obtain professional business valuation
□ Prepare 3-5 years of financial statements
□ Reconcile all accounts
□ Document all revenue sources
□ List all contracts with values and terms
□ Identify and document any personal expenses run through business
□ Calculate adjusted EBITDA
□ Prepare revenue projections

Financial Documents to Prepare:
□ Profit & Loss statements (3-5 years)
□ Balance sheets (3-5 years)
□ Tax returns (3-5 years)
□ Accounts receivable aging
□ Accounts payable list
□ Equipment list with values
□ Lease agreements

SECTION 2: COMPLIANCE PREPARATION

□ Compile all DODD certifications
□ Organize survey results (5 years)
□ Complete all open POCs
□ Document compliance history narrative
□ Verify all staff background checks current
□ Update all required training
□ Organize MUI/UI incident reports
□ Prepare compliance summary document

SECTION 3: OPERATIONAL PREPARATION

□ Update comprehensive operations manual
□ Document all standard operating procedures
□ Create organizational chart with all positions
□ Prepare staff roster with credentials and tenure
□ Document individual census with service details
□ List all vendor relationships
□ Compile quality metrics and outcomes data
□ Prepare marketing materials and branding assets

SECTION 4: LEGAL PREPARATION

□ Review entity formation documents
□ Compile all contracts and agreements
□ Review assignment and change of control clauses
□ Identify any pending legal matters
□ Review employment agreements
□ Verify insurance coverage
□ Consult with business attorney
□ Prepare list of required notifications

SECTION 5: CONFIDENTIAL INFORMATION MEMORANDUM (CIM)

Prepare CIM including:
□ Executive summary
□ Business overview and history
□ Services provided
□ Individual demographics (de-identified)
□ Staff overview
□ Compliance history summary
□ Financial summary
□ Growth opportunities
□ Asking price rationale

SECTION 6: DUE DILIGENCE PREPARATION

Create organized data room with:
□ Financial documents
□ Compliance documents
□ HR documents (redacted as appropriate)
□ Contract copies
□ Insurance policies
□ Real estate documents
□ Equipment lists
□ Marketing materials

SECTION 7: TRANSITION PLANNING

□ Identify key staff retention needs
□ Develop staff communication plan
□ Plan family/guardian notification
□ Document DODD notification requirements
□ Plan County Board notifications
□ Prepare for staff transition agreements
□ Identify potential transaction advisors

NOTES:
[Add notes as preparation progresses]

Owner Signature: _________________ Date: _________
Advisor Review: __________________ Date: _________`,
  },
  {
    id: "form-closure-notification",
    title: "Agency Closure Notification Template",
    description: "Template for notifying stakeholders of agency closure",
    category: "template",
    content: `AGENCY CLOSURE NOTIFICATION TEMPLATE

[AGENCY LETTERHEAD]

Date: [DATE]

[RECIPIENT NAME AND ADDRESS]

RE: Notice of Agency Closure - [AGENCY NAME]

Dear [RECIPIENT],

This letter serves as formal notification that [AGENCY NAME] will be closing operations effective [CLOSURE DATE]. We are providing this notice [X] days in advance as required by [applicable regulation/contract].

BACKGROUND

After careful consideration, [brief explanation - retirement, financial circumstances, personal reasons, etc.], we have made the difficult decision to close our agency.

TRANSITION PLAN

We are committed to ensuring a smooth transition for all individuals we serve. Our plan includes:

1. Individual Transitions
   - We are working with Service and Support Administrators to identify new providers for each individual
   - Target date for all individual transitions: [DATE]
   - Transition meetings will be scheduled with families/guardians

2. Staff Transitions
   - Staff will receive [X] weeks notice
   - Reference letters will be provided
   - We are coordinating with other providers about employment opportunities

3. Documentation Transfer
   - All individual records will be transferred to new providers
   - Transfer will comply with HIPAA and state requirements
   - Target completion: [DATE]

4. Final Billing
   - All services will be billed through [DATE]
   - Final billing submissions by [DATE]

KEY CONTACTS

For questions regarding this closure:
Primary Contact: [NAME], [TITLE]
Phone: [PHONE]
Email: [EMAIL]

For individual transition questions:
Contact: [NAME]
Phone: [PHONE]

ACKNOWLEDGMENT REQUESTED

Please confirm receipt of this notification by [DATE] by contacting [NAME] at [PHONE/EMAIL].

We deeply appreciate [the relationship/partnership/support] we have shared and are committed to making this transition as smooth as possible.

Sincerely,

[SIGNATURE]
[NAME]
[TITLE]
[AGENCY NAME]

cc: [List other parties receiving copies]

---
CUSTOMIZE FOR DIFFERENT RECIPIENTS:

For DODD:
- Include provider number
- Reference applicable OAC rules
- Request guidance on certification surrender

For County Board:
- Reference contract number
- Specify individuals affected
- Include coordination contact

For Families/Guardians:
- Use compassionate language
- Emphasize continuity of care
- Provide direct contact information

For Staff:
- Reference employment policies
- Include separation information
- Provide reference letter commitment`,
  },
  {
    id: "form-knowledge-transfer",
    title: "Knowledge Transfer Documentation",
    description: "Document institutional knowledge for succession",
    category: "form",
    content: `KNOWLEDGE TRANSFER DOCUMENTATION

Agency Name: [AGENCY NAME]
Outgoing Person: [NAME] / [POSITION]
Date Prepared: [DATE]

SECTION 1: KEY RELATIONSHIPS

County Board Contacts
Name: [NAME]
Title: [TITLE]
Relationship Notes: [How you work together, preferences, history]
Best Contact Method: [Phone/Email/In-person]
Important Dates: [Budget cycles, meetings, etc.]

SSA Relationships
SSA 1: [NAME]
Individuals Served: [LIST]
Relationship Notes: [Communication preferences, history]

SSA 2: [NAME]
Individuals Served: [LIST]
Relationship Notes: [Communication preferences, history]

[Add more as needed]

MCO Contacts
MCO Name: [NAME]
Primary Contact: [NAME/TITLE]
Provider Relations: [CONTACT INFO]
Relationship Notes: [History, preferences]

Vendor Relationships
Vendor: [NAME]
Service: [WHAT THEY PROVIDE]
Contact: [NAME/PHONE/EMAIL]
Notes: [Payment terms, history, alternatives]

[Add more vendors]

SECTION 2: RECURRING RESPONSIBILITIES

Daily Tasks
□ [Task] - [How to do it] - [Where to find resources]
□ [Task] - [How to do it] - [Where to find resources]

Weekly Tasks
□ [Task] - [Day of week] - [Process notes]
□ [Task] - [Day of week] - [Process notes]

Monthly Tasks
□ [Task] - [Due date] - [Process and contacts]
□ [Task] - [Due date] - [Process and contacts]

Annual Tasks
□ [Task] - [Month] - [Detailed process]
□ [Task] - [Month] - [Detailed process]

SECTION 3: CRITICAL PROCESSES

Process 1: [NAME - e.g., "Billing Submission"]
Steps:
1. [Step one details]
2. [Step two details]
3. [Step three details]
Contacts: [Who to call if issues]
Where to Find: [File location, system access]
Common Problems: [Issues and solutions]

Process 2: [NAME - e.g., "DODD Certification Renewal"]
Steps:
1. [Step one details]
2. [Step two details]
3. [Step three details]
Contacts: [Who to call if issues]
Where to Find: [File location, system access]
Common Problems: [Issues and solutions]

[Add more processes]

SECTION 4: ACCESS AND CREDENTIALS

System Access
System: [NAME]
URL: [ADDRESS]
Username: [Stored in password manager location]
Notes: [Any special access requirements]

[Add more systems]

Financial Access
Bank: [NAME]
Account Type: [Checking/Savings]
Signers: [Current authorized signers]
Access Notes: [Online banking, check ordering]

SECTION 5: INSTITUTIONAL KNOWLEDGE

Unwritten Rules/Customs
- [Thing that isn't documented but important to know]
- [Another unwritten expectation or practice]
- [Historical context that affects current operations]

Lessons Learned
- [What I wish I knew when I started]
- [Mistakes to avoid]
- [Shortcuts that work]

Key Advice for Successor
- [Your most important advice]
- [What to prioritize]
- [Who to build relationships with first]

SECTION 6: QUESTIONS AND FOLLOW-UP

Questions to Address During Transition:
1. [Question/topic that needs discussion]
2. [Question/topic that needs discussion]
3. [Question/topic that needs discussion]

Follow-Up Availability:
I am available for questions until [DATE]
Best contact method: [PHONE/EMAIL]
Response time commitment: [e.g., within 24 hours]

Prepared By: _________________ Date: _________
Received By: _________________ Date: _________`,
  },
  {
    id: "form-valuation-prep",
    title: "Business Valuation Preparation Worksheet",
    description: "Prepare for professional business valuation",
    category: "form",
    content: `BUSINESS VALUATION PREPARATION WORKSHEET

Agency Name: [AGENCY NAME]
Prepared By: [NAME]
Date: [DATE]

PURPOSE
This worksheet helps you gather information needed for a professional business valuation. Having this information ready will make the valuation process faster and more accurate.

SECTION 1: BASIC BUSINESS INFORMATION

Legal Business Name: _________________________________
DBA (if different): ___________________________________
Entity Type: □ LLC  □ S-Corp  □ C-Corp  □ Partnership  □ Sole Prop
State of Formation: __________________________________
Year Established: ____________________________________
DODD Provider Number: _______________________________
NPI Number: ________________________________________

Ownership Structure:
Owner 1: [NAME] ____% ownership
Owner 2: [NAME] ____% ownership
[Add more if needed]

SECTION 2: SERVICE INFORMATION

Services Provided (check all that apply):
□ Residential Services (ICF/IID)
□ Residential Services (Waiver)
□ Day Services
□ Transportation
□ Remote Support
□ Homemaker/Personal Care
□ Other: _________________

Current Individual Census:
Service Type | # Individuals | Monthly Revenue
____________|______________|________________
____________|______________|________________
____________|______________|________________

Average Length of Service: _____ years
Turnover Rate (individuals): _____% annually

SECTION 3: FINANCIAL SUMMARY

Revenue (Last 3 Years):
Year [____]: $______________
Year [____]: $______________
Year [____]: $______________

EBITDA (Earnings Before Interest, Taxes, Depreciation, Amortization):
Year [____]: $______________
Year [____]: $______________
Year [____]: $______________

Owner Compensation (salary + benefits + perks):
Year [____]: $______________
Year [____]: $______________
Year [____]: $______________

Adjustments to Consider:
□ Personal expenses run through business: $________/year
□ Above-market rent to related party: $________/year
□ Above/below market owner salary: $________/year
□ One-time expenses not recurring: $________
□ Other: _______________________________

SECTION 4: ASSETS AND LIABILITIES

Real Estate Owned:
Property | Estimated Value | Outstanding Mortgage
_________|________________|____________________
_________|________________|____________________

Vehicles:
Vehicle | Year | Estimated Value | Loan Balance
________|______|________________|______________
________|______|________________|______________

Equipment:
Major Equipment | Estimated Value
________________|________________
________________|________________

Liabilities:
Type | Balance | Monthly Payment
_____|_________|________________
_____|_________|________________

SECTION 5: CONTRACTS AND REVENUE STABILITY

Major Contracts:
Contract | Annual Value | Expiration | Assignable?
_________|_____________|____________|____________
_________|_____________|____________|____________

Revenue Concentration:
Largest individual = ____% of revenue
Top 3 individuals = ____% of revenue
Government/Medicaid = ____% of revenue

SECTION 6: STAFF INFORMATION

Total Staff Count: ______
Full-Time: ______
Part-Time: ______

Average Tenure: ______ years
Annual Turnover Rate: ______%

Key Employees (would significantly impact business if they left):
Name | Position | Years | Salary
_____|__________|_______|________
_____|__________|_______|________

SECTION 7: COMPLIANCE HISTORY

Last Survey Date: ______________
Result: □ No findings  □ Minor findings  □ Significant findings

Open POCs: □ Yes  □ No
If yes, describe: _______________________________

MUI History (last 3 years):
Year | # MUIs | # Substantiated
_____|________|________________
_____|________|________________
_____|________|________________

SECTION 8: GROWTH FACTORS

Capacity for Growth:
□ Waitlist exists: ______ individuals waiting
□ Physical capacity available: ______ additional individuals
□ Staffing capacity to grow: □ Yes  □ No
□ Contract capacity to grow: □ Yes  □ No

Recent Investments:
Investment | Amount | Year
___________|________|_____
___________|________|_____

SECTION 9: QUESTIONS FOR VALUATOR

List questions you want the valuator to address:
1. _________________________________________________
2. _________________________________________________
3. _________________________________________________

DOCUMENTS TO PROVIDE TO VALUATOR
□ Tax returns (3-5 years)
□ Financial statements (3-5 years)
□ Current year-to-date financials
□ Individual census with revenue details
□ Staff roster with salary information
□ Copy of all significant contracts
□ DODD certification
□ Survey results (3 years)
□ Real estate appraisals (if owned)
□ Equipment list

Worksheet Completed By: _____________ Date: _________`,
  },
];

// Demo data for pre-populated scenarios (completed scenarios in demo mode)
export const DEMO_SCENARIO_COMPLETIONS = [
  { category_id: "leadership-transition", scenario_id: "lt-1", is_correct: true, points_earned: 10 },
  { category_id: "leadership-transition", scenario_id: "lt-2", is_correct: true, points_earned: 10 },
  { category_id: "selling-agency", scenario_id: "sa-1", is_correct: true, points_earned: 10 },
];

// Assessment scoring interpretation
export function getAssessmentGrade(score: number, maxScore: number): { grade: string; label: string; description: string; color: string } {
  const percentage = (score / maxScore) * 100;
  
  if (percentage >= 85) {
    return {
      grade: "A",
      label: "Succession Ready",
      description: "Your agency is well-prepared for transition. Focus on maintaining documentation and developing your successor.",
      color: "emerald",
    };
  } else if (percentage >= 70) {
    return {
      grade: "B",
      label: "Mostly Ready",
      description: "Your agency has good foundation but needs some areas strengthened before transition.",
      color: "blue",
    };
  } else if (percentage >= 55) {
    return {
      grade: "C",
      label: "Needs Work",
      description: "Several areas require significant attention before your agency is ready for transition.",
      color: "yellow",
    };
  } else if (percentage >= 40) {
    return {
      grade: "D",
      label: "Not Ready",
      description: "Major gaps exist in succession readiness. Start addressing critical areas immediately.",
      color: "orange",
    };
  } else {
    return {
      grade: "F",
      label: "Critical Gaps",
      description: "Your agency has significant work ahead to prepare for any form of transition.",
      color: "red",
    };
  }
}
