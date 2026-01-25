// 30-Day Game Plan Content

export interface GamePlanTask {
  id: string;
  title: string;
  description: string;
  tips?: string[];
  isRequired?: boolean;
  oacReference?: string;
  example?: string;
}

export interface GamePlanModule {
  id: string;
  title: string;
  description: string;
  icon: string;
  tasks: GamePlanTask[];
}

export interface GamePlanPhase {
  id: string;
  phase: number;
  title: string;
  subtitle: string;
  daysRange: string;
  daysStart: number;
  daysEnd: number;
  color: string;
  icon: string;
  modules: GamePlanModule[];
}

export const gamePlanPhases: GamePlanPhase[] = [
  {
    id: "documentation",
    phase: 1,
    title: "Final Documentation",
    subtitle: "Get your paperwork in order",
    daysRange: "Days 30-21",
    daysStart: 30,
    daysEnd: 21,
    color: "blue",
    icon: "FileText",
    modules: [
      {
        id: "doc-audit",
        title: "Document Audit Checklist",
        description: "Verify all required documents are current and accessible",
        icon: "ClipboardCheck",
        tasks: [
          { id: "doc-1", title: "ISPs are current (within 365 days)", description: "Check all Individual Service Plans have been updated within the past year", isRequired: true, oacReference: "OAC 5123-4-02(B)(1)", example: "John's ISP was last updated on 3/15/2024 - within the required annual timeframe" },
          { id: "doc-2", title: "MARs are complete and accurate", description: "Medication Administration Records have no gaps or errors", isRequired: true, oacReference: "OAC 5123-4-03(D)", example: "All medication administrations initialed, with PRN effectiveness documented within 1 hour" },
          { id: "doc-3", title: "Training records are up-to-date", description: "All staff training documentation is current", isRequired: true, oacReference: "OAC 5123-2-08(C)", example: "CPR/First Aid certificates show completion dates and expiration dates for all DSPs" },
          { id: "doc-4", title: "Incident reports are filed correctly", description: "All incidents documented within required timeframes", isRequired: true, oacReference: "OAC 5123-17-02(D)", example: "MUI filed within 3 hours of discovery; UIR documented same day with follow-up completed" },
          { id: "doc-5", title: "Fire drill logs are current", description: "Monthly fire drills documented with all required information", oacReference: "OAC 5123-3-03(H)", example: "Fire drill log shows date, time, evacuation time, participants, and any issues noted" },
          { id: "doc-6", title: "Vehicle inspection logs complete", description: "If applicable, all vehicle maintenance and inspection records", oacReference: "OAC 5123-3-03(J)", example: "Pre-trip inspection completed before each use, including fluid levels, lights, and safety equipment" },
          { id: "doc-7", title: "Rights restriction documentation", description: "Any rights restrictions have proper documentation and approval", oacReference: "OAC 5123-2-06(F)", example: "Rights restriction for locked medication cabinet includes team review, individual consent, and 90-day renewal" },
        ]
      },
      {
        id: "missing-docs",
        title: "Missing Doc Recovery Guide",
        description: "How to handle gaps in documentation",
        icon: "FileSearch",
        tasks: [
          { id: "miss-1", title: "Identify documentation gaps", description: "Create a list of all missing or incomplete documents", oacReference: "OAC 5123-4-02", example: "Audit revealed 2 ISPs needing signatures and 3 training certificates expiring this month" },
          { id: "miss-2", title: "Late entry protocol", description: "For missing entries, use 'late entry' notation with current date and explanation", tips: ["Never backdate documents", "Use 'Late entry for [date]' format", "Include reason for late entry"], oacReference: "OAC 5123-4-03(G)", example: "Late entry 1/15/25 for 1/10/25: Medication administered but not initialed due to emergency - staff Jane Doe" },
          { id: "miss-3", title: "Verbal order documentation", description: "Document any verbal orders properly within 24 hours", oacReference: "OAC 5123-4-03(C)", example: "Verbal order from Dr. Smith on 1/10/25 at 2pm to increase Lisinopril to 20mg - countersigned 1/11/25" },
          { id: "miss-4", title: "Signature collection plan", description: "Schedule time to collect any missing signatures from staff or guardians", oacReference: "OAC 5123-4-02(B)(2)", example: "Guardian signature needed on ISP by Friday; scheduled phone call for 3pm tomorrow" },
          { id: "miss-5", title: "Addendum procedures", description: "Learn proper addendum format for corrections", oacReference: "OAC 5123-4-03(G)", example: "Addendum: 'Entry dated 1/5/25 corrected - Blood pressure was 130/85, not 130/95 - Staff JD 1/15/25'" },
        ]
      },
      {
        id: "organization",
        title: "Organization System",
        description: "Set up an efficient filing system for the visit",
        icon: "FolderOpen",
        tasks: [
          { id: "org-1", title: "Tab and label all binders", description: "Use consistent labeling system across all documentation", example: "Tabs: ISP, MARs, Health Records, Training, Incidents, Financial - color-coded by individual" },
          { id: "org-2", title: "Create quick-reference sheets", description: "Prepare summary sheets for common information requests", example: "One-page staff training matrix showing all certifications and expiration dates" },
          { id: "org-3", title: "Set up survey station", description: "Designate a work area for the surveyor with needed supplies", example: "Quiet table near files with chair, pens, paper, water, and power outlet for laptop" },
          { id: "org-4", title: "Prepare individual files", description: "Ensure each individual's file is complete and organized", example: "Each file has current ISP on top, followed by health info, MARs, and incident reports" },
        ]
      }
    ]
  },
  {
    id: "mock-audit",
    phase: 2,
    title: "Mock Audit",
    subtitle: "Practice makes prepared",
    daysRange: "Days 20-14",
    daysStart: 20,
    daysEnd: 14,
    color: "purple",
    icon: "Search",
    modules: [
      {
        id: "self-assessment",
        title: "Self-Assessment Walkthrough",
        description: "Walk through your site like a surveyor would",
        icon: "Footprints",
        tasks: [
          { id: "self-1", title: "Entrance & common areas", description: "Check postings, cleanliness, safety hazards", tips: ["Rights poster visible?", "Emergency numbers posted?", "Fire extinguisher accessible?"], oacReference: "OAC 5123-3-03(B)", example: "Rights poster at eye level by entrance, emergency numbers by phone, fire extinguisher in kitchen (checked monthly)" },
          { id: "self-2", title: "Medication storage area", description: "Verify proper storage, organization, and documentation", tips: ["Locked cabinet?", "No expired medications?", "Count sheets current?"], oacReference: "OAC 5123-4-03(B)", example: "Locked medication cabinet in staff office, organized alphabetically by individual, count sheets match inventory" },
          { id: "self-3", title: "Kitchen & food storage", description: "Check food safety, temperatures, cleanliness", tips: ["Refrigerator temp log?", "No expired food?", "Sanitization supplies?"], oacReference: "OAC 5123-3-03(G)", example: "Refrigerator at 38°F (logged daily), all food labeled with open dates, sanitizer at proper dilution" },
          { id: "self-4", title: "Bedrooms & bathrooms", description: "Privacy, safety, personalization", tips: ["Personal items visible?", "Grab bars secure?", "No tripping hazards?"], oacReference: "OAC 5123-3-03(D)", example: "Each bedroom has personal photos, secure grab bars in bathroom, clear pathways throughout" },
          { id: "self-5", title: "File room/office", description: "Organization, confidentiality, accessibility", oacReference: "OAC 5123-2-02(K)", example: "Locked file cabinets for confidential records, clean workspace, computer password-protected" },
          { id: "self-6", title: "Outdoor areas", description: "Safety, accessibility, maintenance", oacReference: "OAC 5123-3-03(E)", example: "Wheelchair-accessible ramp, fenced yard with secure gate, no debris or hazards on walkways" },
        ]
      },
      {
        id: "peer-review",
        title: "Peer Review",
        description: "Have a colleague audit your site",
        icon: "Users",
        tasks: [
          { id: "peer-1", title: "Schedule peer review", description: "Invite a trusted colleague to do a mock survey", example: "Asked Quality Coordinator from partner agency to visit Friday at 10am for 2-hour review" },
          { id: "peer-2", title: "Provide scoring sheet", description: "Give them a checklist to document findings", example: "Used the Peer Review Scoring Sheet from this app to guide their assessment" },
          { id: "peer-3", title: "Debrief and document", description: "Review findings together and create action plan", example: "Created action items: fix bathroom grab bar, update 2 ISPs, retrain staff on PRN documentation" },
          { id: "peer-4", title: "Address critical items", description: "Fix any immediate concerns identified", example: "Grab bar repaired same day; ISP updates scheduled for tomorrow; PRN training Friday" },
        ]
      },
      {
        id: "top-citations",
        title: "Top 20 Citation Areas",
        description: "The most common citations to watch for",
        icon: "AlertTriangle",
        tasks: [
          { id: "cite-1", title: "ISP implementation", description: "Services being delivered as written in the ISP", isRequired: true, oacReference: "OAC 5123-4-02(D)", example: "ISP says 'community outings 2x weekly' - documentation shows outings on Tues and Sat each week" },
          { id: "cite-2", title: "Medication errors", description: "Documentation of administration, storage issues", isRequired: true, oacReference: "OAC 5123-4-03(E)", example: "All MARs initialed at administration time, PRN effectiveness noted within 1 hour, no missed doses" },
          { id: "cite-3", title: "Incident reporting timeliness", description: "Reports filed within required timeframes", oacReference: "OAC 5123-17-02(D)", example: "MUI report filed to county board within 3 hours of discovery; investigation started immediately" },
          { id: "cite-4", title: "Staff training gaps", description: "Required trainings completed and documented", oacReference: "OAC 5123-2-08(C)(2)", example: "All DSPs have current CPR/First Aid, Med Admin certification, and annual Rights training documented" },
          { id: "cite-5", title: "Rights restrictions without approval", description: "Any restrictions have proper due process", oacReference: "OAC 5123-2-06(F)", example: "Locked refrigerator has team approval, individual consent, less restrictive alternatives considered, 90-day review" },
          { id: "cite-6", title: "Health & safety hazards", description: "Physical environment issues", oacReference: "OAC 5123-3-03(C)", example: "No frayed cords, cleaning supplies locked, water heater at safe temperature, smoke detectors working" },
          { id: "cite-7", title: "Missing signatures", description: "Documentation lacking required signatures", oacReference: "OAC 5123-4-02(B)(2)", example: "ISPs signed by individual/guardian, SSA, and all team members within 30 days of meeting" },
          { id: "cite-8", title: "Background check compliance", description: "All staff properly screened", oacReference: "OAC 5123-2-02(C)", example: "BCI/FBI checks completed before hire, ABCRS checks current for all staff, results documented in personnel files" },
          { id: "cite-9", title: "Fire safety compliance", description: "Drills, equipment, egress", oacReference: "OAC 5123-3-03(H)", example: "Monthly fire drills documented with times under 3 minutes, extinguishers inspected annually, exits unobstructed" },
          { id: "cite-10", title: "Financial documentation", description: "Personal funds properly managed and documented", oacReference: "OAC 5123-2-16(D)", example: "Individual funds tracked with receipts, monthly reconciliation signed, no commingling of funds" },
        ]
      }
    ]
  },
  {
    id: "qa-training",
    phase: 3,
    title: "Q&A Training",
    subtitle: "Know what to say and how to say it",
    daysRange: "Days 13-7",
    daysStart: 13,
    daysEnd: 7,
    color: "amber",
    icon: "MessageCircle",
    modules: [
      {
        id: "flash-cards",
        title: "Common Surveyor Questions",
        description: "Practice answering these frequently asked questions",
        icon: "HelpCircle",
        tasks: [
          { id: "qa-1", title: "\"Walk me through a typical day here\"", description: "Be ready to describe daily routines, activities, and how individual choice is supported", tips: ["Focus on person-centered language", "Highlight individual preferences", "Mention community integration"], oacReference: "OAC 5123-2-14(A)", example: "John wakes around 8am, chooses his breakfast, takes medications at 9. He attends day program at 10, returns at 3 for activities he selects - today was art." },
          { id: "qa-2", title: "\"How do you handle behavior incidents?\"", description: "Explain your behavior support process and documentation", tips: ["Reference behavior support plans", "Describe de-escalation techniques", "Mention debriefing process"], oacReference: "OAC 5123-2-06(E)", example: "We follow John's behavior support plan - redirect calmly, offer choices, document in the log. If escalation occurs, we use approved techniques only." },
          { id: "qa-3", title: "\"What happens if someone refuses medication?\"", description: "Know your refusal protocol and documentation requirements", tips: ["Never force medication", "Document the refusal", "Contact nursing/physician as required"], oacReference: "OAC 5123-4-03(F)", example: "I document the refusal on the MAR with reason if known, notify nursing within 1 hour, and follow up per physician orders if applicable." },
          { id: "qa-4", title: "\"How do individuals make choices here?\"", description: "Provide specific examples of choice-making opportunities", oacReference: "OAC 5123-2-06(B)", example: "Mary chooses what to eat, what to wear, when to go to bed. We offer options and respect her decisions, even if we'd choose differently." },
          { id: "qa-5", title: "\"What training have you completed?\"", description: "Be ready to list your trainings and when they were completed", oacReference: "OAC 5123-2-08(C)", example: "I'm current on CPR/First Aid (expires June 2025), Med Admin, Rights training (completed January 2025), and abuse prevention." },
          { id: "qa-6", title: "\"How do you report incidents?\"", description: "Know your incident reporting chain and timelines", oacReference: "OAC 5123-17-02(D)", example: "I immediately notify my supervisor, complete the UIR same day. For MUIs, we report to the county board within 3 hours of discovery." },
          { id: "qa-7", title: "\"Show me where [X document] is\"", description: "Know your filing system and be able to locate documents quickly", example: "ISPs are in individual binders in alphabetical order, MARs in the medication room, training records in the staff file cabinet." },
        ]
      },
      {
        id: "objection-scripts",
        title: "Respectful Objection Scripts",
        description: "How to professionally disagree with a surveyor",
        icon: "Shield",
        tasks: [
          { id: "obj-1", title: "\"I understand your concern, however...\"", description: "The go-to phrase for professional disagreement", tips: ["Acknowledge their perspective first", "Present facts calmly", "Offer to show documentation"] },
          { id: "obj-2", title: "\"May I show you the documentation?\"", description: "Redirect to evidence when you disagree with a finding" },
          { id: "obj-3", title: "\"Could you help me understand the regulation?\"", description: "Ask for clarification if you believe there's a misinterpretation" },
          { id: "obj-4", title: "\"I'd like to note for the record...\"", description: "How to formally express disagreement during the survey" },
          { id: "obj-5", title: "When to escalate", description: "Know when to involve your supervisor or request a break" },
        ]
      },
      {
        id: "doc-defense",
        title: "Documentation Defense",
        description: "How to explain gaps professionally",
        icon: "FileWarning",
        tasks: [
          { id: "def-1", title: "Explaining staff turnover", description: "\"We've had transitions, and here's how we've addressed continuity...\"" },
          { id: "def-2", title: "Explaining late entries", description: "\"This was entered late due to [reason], as noted in the entry...\"" },
          { id: "def-3", title: "Explaining gaps in service", description: "\"During this period, [individual] was hospitalized/chose not to participate...\"" },
          { id: "def-4", title: "Explaining missing signatures", description: "Be honest, show corrective action taken" },
        ]
      },
      {
        id: "individual-interview",
        title: "Individual Interview Prep",
        description: "How to prepare individuals and staff for surveyor interviews",
        icon: "HeartHandshake",
        tasks: [
          { id: "int-1", title: "Explain the visit in simple terms", description: "Help individuals understand that visitors are checking to make sure they're happy and safe", tips: ["Use person-centered language", "Reassure them it's not a test", "Let them know staff will be nearby"], isRequired: true },
          { id: "int-2", title: "Common questions surveyors ask individuals", description: "Surveyors may ask: 'Do you like living here?', 'Do staff help you?', 'What do you do for fun?'", tips: ["Don't coach specific answers", "Focus on comfort, not script", "It's OK if they say negative things honestly"] },
          { id: "int-3", title: "What surveyors look for in responses", description: "They assess happiness, safety, choice-making, and whether the person knows their rights" },
          { id: "int-4", title: "Staff should NOT coach individuals", description: "Coaching is obvious and can result in citations - natural responses are best", isRequired: true },
          { id: "int-5", title: "How to support anxious individuals", description: "Some individuals may be nervous - prepare calming strategies", tips: ["Have comfort items available", "Allow breaks if needed", "Staff can request to pause if individual is distressed"] },
          { id: "int-6", title: "Handling difficult questions", description: "If an individual shares something concerning, don't interrupt - let them speak, then address with surveyor after" },
          { id: "int-7", title: "Staff presence during interviews", description: "Staff should be present but not hovering - available for support without influencing answers", tips: ["Stay visible but not intrusive", "Don't answer for the individual", "Offer water or comfort items"] },
          { id: "int-8", title: "After the interview", description: "Thank the individual, debrief privately with staff, document any follow-up needed" },
        ]
      }
    ]
  },
  {
    id: "final-week",
    phase: 4,
    title: "Final Week Prep",
    subtitle: "The home stretch",
    daysRange: "Days 6-1",
    daysStart: 6,
    daysEnd: 1,
    color: "orange",
    icon: "Calendar",
    modules: [
      {
        id: "day-before",
        title: "Day-Before Checklist",
        description: "Final preparations the day before the visit",
        icon: "CheckSquare",
        tasks: [
          { id: "before-1", title: "Confirm staff schedule", description: "Ensure your best staff are scheduled during likely visit times", isRequired: true, oacReference: "OAC 5123-2-02(H)", example: "Schedule your most experienced DSPs during 9am-3pm when surveyors typically arrive" },
          { id: "before-2", title: "Review file organization", description: "Do one final check of all documentation", oacReference: "OAC 5123-4-02(A)", example: "Walk through each individual's binder - ISP on top, then health records, MARs, incident reports" },
          { id: "before-3", title: "Clean and organize", description: "Ensure the environment is clean and hazard-free", oacReference: "OAC 5123-3-03(C)", example: "Check for clutter in hallways, secure cleaning supplies, ensure bathrooms are stocked" },
          { id: "before-4", title: "Charge devices", description: "Ensure any tablets, phones for documentation are charged", example: "Plug in all devices overnight; have backup chargers available" },
          { id: "before-5", title: "Prepare surveyor workspace", description: "Set up a comfortable area with supplies", example: "Quiet table with chair, notepad, pens, water, WiFi password card, power outlet access" },
          { id: "before-6", title: "Get good rest", description: "Don't stay up late preparing - rest is important!", example: "Set alarm for normal wake time; avoid last-minute cramming that increases anxiety" },
        ]
      },
      {
        id: "staff-briefing",
        title: "Staff Briefing Guide",
        description: "What to tell your team before the visit",
        icon: "Users",
        tasks: [
          { id: "brief-1", title: "Explain the process", description: "Brief all staff on what to expect during the survey", oacReference: "OAC 5123-2-02(I)", example: "Hold 15-minute stand-up meeting: 'Surveyor will observe routines, review files, interview staff and individuals'" },
          { id: "brief-2", title: "Review who answers what", description: "Clarify roles - who handles document requests, questions, etc.", example: "Manager handles document requests; direct care staff answer about daily routines; nursing handles med questions" },
          { id: "brief-3", title: "Remind about honesty", description: "Emphasize: always be truthful, never guess, it's OK to say 'I don't know'", example: "Practice saying: 'I'm not sure about that, but I can find out for you' or 'Let me get my supervisor'" },
          { id: "brief-4", title: "What NOT to say", description: "Review things to avoid: volunteering extra info, making excuses, complaining", example: "Don't say 'We've been short-staffed' or 'That's how the last manager did it' - focus on current practices" },
          { id: "brief-5", title: "Calm reassurance", description: "Help staff understand this is normal and they're prepared", example: "Remind team: 'You do this work every day. Just show them what we do - you've got this!'" },
        ]
      },
      {
        id: "environment",
        title: "Environment Prep",
        description: "Physical space readiness",
        icon: "Home",
        tasks: [
          { id: "env-1", title: "Safety walkthrough", description: "Check for hazards, proper storage, clear pathways", oacReference: "OAC 5123-3-03(C)", example: "Walk every room: no frayed cords, rugs secured, furniture stable, lighting adequate" },
          { id: "env-2", title: "Emergency equipment check", description: "Fire extinguishers, first aid kits, AED if applicable", oacReference: "OAC 5123-3-03(H)", example: "Fire extinguisher gauge in green zone, tag shows current inspection, first aid kit fully stocked" },
          { id: "env-3", title: "Medication storage verification", description: "Locked, organized, no expired medications", oacReference: "OAC 5123-4-03(B)", example: "Med cabinet locked, organized by individual, no expired meds, count sheets current" },
          { id: "env-4", title: "Posted items current", description: "Menus, schedules, rights info, emergency numbers", oacReference: "OAC 5123-3-03(B)", example: "Rights poster visible at entrance, emergency numbers by phone, current week's menu posted" },
          { id: "env-5", title: "Temperature logs current", description: "Refrigerator, freezer, and any other required logs", oacReference: "OAC 5123-3-03(G)", example: "Food fridge at 38°F, freezer at 0°F, logs initialed daily with no gaps" },
        ]
      },
      {
        id: "med-pass-prep",
        title: "Medication Pass Prep",
        description: "Prepare for live medication observation during the survey",
        icon: "Pill",
        tasks: [
          { id: "med-1", title: "Review the 6 Rights", description: "Right person, medication, dose, time, route, documentation - know these cold", isRequired: true, oacReference: "OAC 5123-4-03(D)", example: "Before administering: verify John's identity, check Metformin 500mg matches MAR, confirm 8am time, oral route, then initial after" },
          { id: "med-2", title: "Check all MARs for completeness", description: "No blanks, all initials present, PRN follow-ups documented", isRequired: true, oacReference: "OAC 5123-4-03(D)", example: "Every box initialed or has refusal code, PRN entries show reason given and effectiveness checked at 30-60 minutes" },
          { id: "med-3", title: "Verify medication counts", description: "Controlled substance counts match documentation exactly", oacReference: "OAC 5123-4-03(B)(5)", example: "Oxycodone count log shows 28 tablets - physical count matches, both shifts initial each count" },
          { id: "med-4", title: "Check for expired medications", description: "Remove any expired meds and document disposal properly", oacReference: "OAC 5123-4-03(B)(4)", example: "Found expired Tylenol (exp 12/2024) - removed, documented on destruction log, two staff witnessed and signed" },
          { id: "med-5", title: "Practice narrating your process", description: "Quietly explain what you're doing: 'Verifying identity... checking MAR... confirming dose...'", tips: ["Stay calm and methodical", "Follow your normal routine", "Don't rush because you're being watched"], oacReference: "OAC 5123-4-03(D)", example: "I verbalize: 'This is John Doe, I'm giving Metformin 500mg per the 8am order, oral tablet, I'll initial after'" },
          { id: "med-6", title: "Know your refusal protocol", description: "What to do if someone refuses during observation: document, notify, don't force", oacReference: "OAC 5123-4-03(F)", example: "If John refuses: document 'R' on MAR with note 'refused, offered again in 30 min, still refused - notified RN'" },
          { id: "med-7", title: "Prepare for questions during pass", description: "Surveyor may ask about specific medications, interactions, or individual preferences", oacReference: "OAC 5123-4-03(E)", example: "Know each med's purpose: 'Metformin is for diabetes, Lisinopril for blood pressure, PRN Tylenol for headaches'" },
          { id: "med-8", title: "Review PRN documentation", description: "PRN meds need: reason given, time given, effectiveness follow-up", tips: ["Follow-up typically within 1 hour", "Document effectiveness or lack thereof", "Know your agency's specific timeframes"], oacReference: "OAC 5123-4-03(D)(3)", example: "PRN Tylenol given at 2pm for headache - follow-up at 2:45pm: 'John reports headache resolved, pain 0/10'" },
          { id: "med-9", title: "Check medication storage temps", description: "Refrigerated meds in range, room temp appropriate, logs current", oacReference: "OAC 5123-4-03(B)(2)", example: "Medication refrigerator at 38°F (36-46°F acceptable), temp log current, insulin stored properly" },
          { id: "med-10", title: "Review recent medication errors", description: "Know about any recent errors and what corrective action was taken", oacReference: "OAC 5123-4-03(H)", example: "Dose missed on 1/5 due to staff error - reported same day, retraining completed, supervision increased for 2 weeks" },
        ]
      }
    ]
  },
  {
    id: "visit-day",
    phase: 5,
    title: "Visit Day",
    subtitle: "You've got this!",
    daysRange: "Day 0",
    daysStart: 0,
    daysEnd: 0,
    color: "red",
    icon: "Zap",
    modules: [
      {
        id: "audit-binder",
        title: "Audit Binder Setup",
        description: "Organize your documentation for easy access during the survey",
        icon: "FolderOpen",
        tasks: [
          { id: "binder-1", title: "Tab 1: Agency Overview", description: "Provider agreement, certificate of accreditation, organizational chart, mission statement", oacReference: "OAC 5123-2-01", example: "Include: provider number, accreditation dates, administrator contact info, service areas" },
          { id: "binder-2", title: "Tab 2: Policies & Procedures", description: "Current policy manual table of contents with last review dates", oacReference: "OAC 5123-4-02(B)", example: "Highlight recent updates; include policy review log showing annual review dates" },
          { id: "binder-3", title: "Tab 3: Individual Files Index", description: "List of all individuals served with file locations", oacReference: "OAC 5123-17-02", example: "Alphabetical list: Name, DOB, SSA contact, file cabinet/folder location, ISP date" },
          { id: "binder-4", title: "Tab 4: Staff Training Summary", description: "Matrix showing all staff and their training completion status", oacReference: "OAC 5123-2-08", example: "Spreadsheet: Staff name, hire date, First Aid exp., CPR exp., Med Admin exp., annual training dates" },
          { id: "binder-5", title: "Tab 5: Personnel Files Index", description: "List of all current staff with file locations and key dates", oacReference: "OAC 5123-2-02", example: "Include: hire date, background check date, health screening date, driver's license exp." },
          { id: "binder-6", title: "Tab 6: Fire & Safety", description: "Fire drill logs, extinguisher inspection, emergency plans", oacReference: "OAC 5123-3-03(E)", example: "Last 12 months of fire drills, floor plans with exits marked, emergency contact list" },
          { id: "binder-7", title: "Tab 7: Vehicle Documentation", description: "Insurance, registrations, inspection records, mileage logs", oacReference: "OAC 5123-3-04", example: "Current insurance cards, registration copies, monthly vehicle inspection checklists" },
          { id: "binder-8", title: "Tab 8: Incident Reports", description: "MUI/UI log summary, recent reports, follow-up documentation", oacReference: "OAC 5123-17-02(D)", example: "Last 12 months summary: date, type, individual, status. Have full reports accessible." },
          { id: "binder-9", title: "Tab 9: Blank Forms", description: "Extra copies of commonly needed forms", example: "Include: incident report forms, training sign-in sheets, fire drill forms, vehicle logs" },
          { id: "binder-10", title: "Tab 10: Quick Reference", description: "Important phone numbers, OAC cheat sheet, surveyor FAQ", example: "SSA contacts, DODD hotline, poison control, key OAC rule summaries" }
        ]
      },
      {
        id: "morning",
        title: "Morning Checklist",
        description: "Start the day right",
        icon: "Sun",
        tasks: [
          { id: "am-1", title: "Arrive early", description: "Be there before your normal start time", example: "Arrive 30-45 minutes before shift; do a quick walkthrough before staff handoff" },
          { id: "am-2", title: "Quick environment scan", description: "One final walkthrough for anything out of place", oacReference: "OAC 5123-3-03(C)", example: "Check: dishes done, beds made, clutter cleared, posted items visible, meds locked" },
          { id: "am-3", title: "Brief on-duty staff", description: "Remind everyone of the plan", example: "Quick huddle: 'Surveyor may come today. Do your normal routine. I'll handle questions.'" },
          { id: "am-4", title: "Have documents ready", description: "Keep commonly requested items accessible", oacReference: "OAC 5123-4-02(A)", example: "ISP binders on table, training records folder ready, personnel files organized alphabetically" },
          { id: "am-5", title: "Position audit binder prominently", description: "Keep your organized binder at your workstation", example: "Binder on desk or table where you'll meet surveyor; tabs visible for easy navigation" },
          { id: "am-6", title: "Take a breath", description: "Center yourself - you're prepared for this", example: "5 deep breaths. Remember: you know this work. Show them what you do every day." },
        ]
      },
      {
        id: "missing-docs",
        title: "Missing Documentation Recovery",
        description: "What to do if you discover gaps during the audit",
        icon: "FileWarning",
        tasks: [
          { id: "miss-1", title: "Stay calm and acknowledge", description: "Don't panic or make excuses - simply acknowledge the gap", example: "'I see we don't have that document readily available. Let me note that and locate it.'" },
          { id: "miss-2", title: "Document what's missing", description: "Write down exactly what's needed: person, date range, document type", example: "Note: 'John Smith - March 2024 MAR - not in binder, checking backup files'" },
          { id: "miss-3", title: "Offer a timeline", description: "Tell the surveyor when you can provide the documentation", example: "'I can have this to you by end of day today' or 'within 24 hours'" },
          { id: "miss-4", title: "Assign someone to locate immediately", description: "Have a team member start searching right away", example: "Text backup staff: 'Need John Smith March MAR - check office filing cabinet'" },
          { id: "miss-5", title: "For missing ISPs/MARs", description: "Contact SSA for copies; show supporting documentation", oacReference: "OAC 5123-17-02", example: "Call SSA for ISP copy; show progress notes, communication logs as interim proof" },
          { id: "miss-6", title: "For missing training records", description: "Contact training provider for duplicate certificates", oacReference: "OAC 5123-2-08", example: "Email DODD training portal support; check online account for completion records" },
          { id: "miss-7", title: "For missing background checks", description: "Contact BCII immediately - this is critical", oacReference: "OAC 5123-2-02", example: "Call WebCheck provider for verification letter; document request with timestamps", isRequired: true },
          { id: "miss-8", title: "Be honest if it doesn't exist", description: "If documentation truly doesn't exist, acknowledge it and state your prevention plan", example: "'We don't have that record. We've now implemented a monthly audit to prevent this.'" }
        ]
      },
      {
        id: "donts",
        title: "The DON'T List",
        description: "Critical things to avoid during the survey",
        icon: "XCircle",
        tasks: [
          { id: "dont-1", title: "DON'T volunteer extra information", description: "Answer questions directly without elaborating unnecessarily", isRequired: true, example: "Q: 'How often do you do fire drills?' A: 'Monthly.' (Don't add: 'We missed one in March because...')" },
          { id: "dont-2", title: "DON'T leave surveyor alone with individuals", description: "Always have staff present during interviews", isRequired: true, oacReference: "OAC 5123-2-06(D)", example: "Staff stays in room during interview for support; positioned nearby but not hovering" },
          { id: "dont-3", title: "DON'T argue or become defensive", description: "Stay professional even if you disagree", example: "Instead of 'That's not fair!' try: 'I understand. May I show you documentation that might provide context?'" },
          { id: "dont-4", title: "DON'T make excuses", description: "Acknowledge issues and focus on corrective action", example: "Instead of 'We've been short-staffed' try: 'We identified this gap and here's our correction plan'" },
          { id: "dont-5", title: "DON'T guess or make things up", description: "If you don't know, say so and offer to find out", example: "'I'm not certain about that specific date. May I check the file and get back to you?'" },
          { id: "dont-6", title: "DON'T badmouth others", description: "Never blame former staff, other agencies, or individuals", example: "Avoid: 'The last manager didn't train us.' Try: 'We've implemented new training protocols since then.'" },
          { id: "dont-7", title: "DON'T panic", description: "Stay calm - surveys are survivable!", example: "If you feel overwhelmed, excuse yourself briefly: 'I'd like to gather that information. May I have a moment?'" },
        ]
      },
      {
        id: "realtime",
        title: "Real-Time Tips",
        description: "In-the-moment guidance",
        icon: "Lightbulb",
        tasks: [
          { id: "rt-1", title: "Take notes", description: "Document questions asked and your responses", example: "Keep notepad handy; jot down key questions and any concerns raised for follow-up" },
          { id: "rt-2", title: "Ask for clarification", description: "If unsure what's being asked, ask them to rephrase", example: "'Could you help me understand what specific timeframe you're asking about?'" },
          { id: "rt-3", title: "Request breaks as needed", description: "It's OK to ask for a moment to gather information", example: "'I'd like to pull that file to give you accurate information. May I have 5 minutes?'" },
          { id: "rt-4", title: "Keep individuals comfortable", description: "Ensure the people you serve aren't stressed", oacReference: "OAC 5123-2-06(B)", example: "Check in with individuals periodically; offer reassurance; maintain normal routines" },
          { id: "rt-5", title: "Stay hydrated and fed", description: "Don't skip meals - you need energy", example: "Keep water at your station; take a quick lunch break; low blood sugar affects performance" },
        ]
      }
    ]
  },
  {
    id: "post-visit",
    phase: 6,
    title: "Post-Visit",
    subtitle: "Next steps after the survey",
    daysRange: "After Visit",
    daysStart: -1,
    daysEnd: -999,
    color: "green",
    icon: "Flag",
    modules: [
      {
        id: "if-cited",
        title: "If Cited: Immediate Steps",
        description: "What to do in the first 24-48 hours after receiving citations",
        icon: "AlertCircle",
        tasks: [
          { id: "cited-1", title: "Don't panic", description: "Citations are common and correctable - this isn't the end", example: "Most agencies receive some citations. Focus on correction, not self-blame." },
          { id: "cited-2", title: "Read citations carefully", description: "Understand exactly what was cited and why", oacReference: "OAC 5123-17-01", example: "Highlight the specific regulation cited, the finding, and what evidence was used" },
          { id: "cited-3", title: "Document your perspective", description: "Write down any context or disagreements while fresh", example: "Note: 'Training certificate was in file but in wrong section' or 'Staff was on approved leave that day'" },
          { id: "cited-4", title: "Notify appropriate parties", description: "Inform your supervisor, county board, or others as required", oacReference: "OAC 5123-17-02(F)", example: "Email supervisor with citation summary within 24 hours; follow agency notification protocol" },
          { id: "cited-5", title: "Begin POC immediately", description: "Start drafting your Plan of Correction right away", oacReference: "OAC 5123-17-02(G)", example: "POC typically due within 10-14 days; start drafting within 48 hours to allow review time" },
          { id: "cited-6", title: "Gather evidence", description: "Collect any documentation that supports your position", example: "Collect: training certificates, dated logs, photos, staff statements, system records" },
        ]
      },
      {
        id: "poc-start",
        title: "POC Quick Start",
        description: "Get your Plan of Correction started",
        icon: "FileEdit",
        tasks: [
          { id: "poc-1", title: "Use the POC Helper", description: "Navigate to the POC Helper tool for guided assistance", example: "The POC Helper walks you through each citation with prompts and templates" },
          { id: "poc-2", title: "Address root cause", description: "Identify WHY the issue occurred, not just what happened", oacReference: "OAC 5123-17-02(G)(1)", example: "Root cause: 'Staff turnover led to training gaps' not just 'Training was missing'" },
          { id: "poc-3", title: "Create specific corrective actions", description: "Be detailed about what will change", oacReference: "OAC 5123-17-02(G)(2)", example: "'Implement monthly training audit checklist reviewed by supervisor on 1st of each month'" },
          { id: "poc-4", title: "Assign responsibility", description: "Who will ensure the correction happens?", oacReference: "OAC 5123-17-02(G)(3)", example: "'Training Coordinator Jane Smith will verify compliance and report to Administrator weekly'" },
          { id: "poc-5", title: "Set realistic timelines", description: "Be honest about how long corrections will take", oacReference: "OAC 5123-17-02(G)(4)", example: "'Policy update by 2/15; staff training complete by 2/28; full implementation by 3/15'" },
        ]
      },
      {
        id: "celebrate",
        title: "Celebrate or Debrief",
        description: "Either way, acknowledge the work",
        icon: "Trophy",
        tasks: [
          { id: "cel-1", title: "If no citations: Celebrate!", description: "Acknowledge the team's hard work and preparation", example: "Team lunch, recognition in staff meeting, certificate of appreciation for key contributors" },
          { id: "cel-2", title: "Document lessons learned", description: "What went well? What could improve for next time?", example: "Debrief meeting within 1 week: 'File organization worked well; need better Q&A prep next time'" },
          { id: "cel-3", title: "Thank your team", description: "Everyone who contributed deserves recognition", example: "Personal thank-you notes, public recognition, small tokens of appreciation" },
          { id: "cel-4", title: "Reset for ongoing compliance", description: "Don't let things slip - maintain your systems", oacReference: "OAC 5123-4-02", example: "Schedule monthly self-audits, quarterly file reviews, annual mock surveys" },
          { id: "cel-5", title: "Share your success", description: "Use the transformation sharing feature to celebrate!", example: "Post to provider community; share tips that worked; inspire other agencies" },
        ]
      }
    ]
  }
];

export const getPhaseForDaysRemaining = (daysRemaining: number): GamePlanPhase | null => {
  if (daysRemaining < 0) {
    return gamePlanPhases.find(p => p.id === "post-visit") || null;
  }
  
  for (const phase of gamePlanPhases) {
    if (daysRemaining >= phase.daysEnd && daysRemaining <= phase.daysStart) {
      return phase;
    }
  }
  
  // If more than 30 days, return phase 1
  if (daysRemaining > 30) {
    return gamePlanPhases[0];
  }
  
  return null;
};

export const getPhaseProgress = (completedTasks: string[], phase: GamePlanPhase): number => {
  const totalTasks = phase.modules.reduce((sum, mod) => sum + mod.tasks.length, 0);
  if (totalTasks === 0) return 0;
  
  const completedInPhase = phase.modules.reduce((sum, mod) => {
    return sum + mod.tasks.filter(t => completedTasks.includes(t.id)).length;
  }, 0);
  
  return Math.round((completedInPhase / totalTasks) * 100);
};
