// 30-Day Game Plan Content

export interface GamePlanTask {
  id: string;
  title: string;
  description: string;
  tips?: string[];
  isRequired?: boolean;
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
          { id: "doc-1", title: "ISPs are current (within 365 days)", description: "Check all Individual Service Plans have been updated within the past year", isRequired: true },
          { id: "doc-2", title: "MARs are complete and accurate", description: "Medication Administration Records have no gaps or errors", isRequired: true },
          { id: "doc-3", title: "Training records are up-to-date", description: "All staff training documentation is current", isRequired: true },
          { id: "doc-4", title: "Incident reports are filed correctly", description: "All incidents documented within required timeframes", isRequired: true },
          { id: "doc-5", title: "Fire drill logs are current", description: "Monthly fire drills documented with all required information" },
          { id: "doc-6", title: "Vehicle inspection logs complete", description: "If applicable, all vehicle maintenance and inspection records" },
          { id: "doc-7", title: "Rights restriction documentation", description: "Any rights restrictions have proper documentation and approval" },
        ]
      },
      {
        id: "missing-docs",
        title: "Missing Doc Recovery Guide",
        description: "How to handle gaps in documentation",
        icon: "FileSearch",
        tasks: [
          { id: "miss-1", title: "Identify documentation gaps", description: "Create a list of all missing or incomplete documents" },
          { id: "miss-2", title: "Late entry protocol", description: "For missing entries, use 'late entry' notation with current date and explanation", tips: ["Never backdate documents", "Use 'Late entry for [date]' format", "Include reason for late entry"] },
          { id: "miss-3", title: "Verbal order documentation", description: "Document any verbal orders properly within 24 hours" },
          { id: "miss-4", title: "Signature collection plan", description: "Schedule time to collect any missing signatures from staff or guardians" },
          { id: "miss-5", title: "Addendum procedures", description: "Learn proper addendum format for corrections" },
        ]
      },
      {
        id: "organization",
        title: "Organization System",
        description: "Set up an efficient filing system for the visit",
        icon: "FolderOpen",
        tasks: [
          { id: "org-1", title: "Tab and label all binders", description: "Use consistent labeling system across all documentation" },
          { id: "org-2", title: "Create quick-reference sheets", description: "Prepare summary sheets for common information requests" },
          { id: "org-3", title: "Set up survey station", description: "Designate a work area for the surveyor with needed supplies" },
          { id: "org-4", title: "Prepare individual files", description: "Ensure each individual's file is complete and organized" },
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
          { id: "self-1", title: "Entrance & common areas", description: "Check postings, cleanliness, safety hazards", tips: ["Rights poster visible?", "Emergency numbers posted?", "Fire extinguisher accessible?"] },
          { id: "self-2", title: "Medication storage area", description: "Verify proper storage, organization, and documentation", tips: ["Locked cabinet?", "No expired medications?", "Count sheets current?"] },
          { id: "self-3", title: "Kitchen & food storage", description: "Check food safety, temperatures, cleanliness", tips: ["Refrigerator temp log?", "No expired food?", "Sanitization supplies?"] },
          { id: "self-4", title: "Bedrooms & bathrooms", description: "Privacy, safety, personalization", tips: ["Personal items visible?", "Grab bars secure?", "No tripping hazards?"] },
          { id: "self-5", title: "File room/office", description: "Organization, confidentiality, accessibility" },
          { id: "self-6", title: "Outdoor areas", description: "Safety, accessibility, maintenance" },
        ]
      },
      {
        id: "peer-review",
        title: "Peer Review",
        description: "Have a colleague audit your site",
        icon: "Users",
        tasks: [
          { id: "peer-1", title: "Schedule peer review", description: "Invite a trusted colleague to do a mock survey" },
          { id: "peer-2", title: "Provide scoring sheet", description: "Give them a checklist to document findings" },
          { id: "peer-3", title: "Debrief and document", description: "Review findings together and create action plan" },
          { id: "peer-4", title: "Address critical items", description: "Fix any immediate concerns identified" },
        ]
      },
      {
        id: "top-citations",
        title: "Top 20 Citation Areas",
        description: "The most common citations to watch for",
        icon: "AlertTriangle",
        tasks: [
          { id: "cite-1", title: "ISP implementation", description: "Services being delivered as written in the ISP", isRequired: true },
          { id: "cite-2", title: "Medication errors", description: "Documentation of administration, storage issues", isRequired: true },
          { id: "cite-3", title: "Incident reporting timeliness", description: "Reports filed within required timeframes" },
          { id: "cite-4", title: "Staff training gaps", description: "Required trainings completed and documented" },
          { id: "cite-5", title: "Rights restrictions without approval", description: "Any restrictions have proper due process" },
          { id: "cite-6", title: "Health & safety hazards", description: "Physical environment issues" },
          { id: "cite-7", title: "Missing signatures", description: "Documentation lacking required signatures" },
          { id: "cite-8", title: "Background check compliance", description: "All staff properly screened" },
          { id: "cite-9", title: "Fire safety compliance", description: "Drills, equipment, egress" },
          { id: "cite-10", title: "Financial documentation", description: "Personal funds properly managed and documented" },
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
          { id: "qa-1", title: "\"Walk me through a typical day here\"", description: "Be ready to describe daily routines, activities, and how individual choice is supported", tips: ["Focus on person-centered language", "Highlight individual preferences", "Mention community integration"] },
          { id: "qa-2", title: "\"How do you handle behavior incidents?\"", description: "Explain your behavior support process and documentation", tips: ["Reference behavior support plans", "Describe de-escalation techniques", "Mention debriefing process"] },
          { id: "qa-3", title: "\"What happens if someone refuses medication?\"", description: "Know your refusal protocol and documentation requirements", tips: ["Never force medication", "Document the refusal", "Contact nursing/physician as required"] },
          { id: "qa-4", title: "\"How do individuals make choices here?\"", description: "Provide specific examples of choice-making opportunities" },
          { id: "qa-5", title: "\"What training have you completed?\"", description: "Be ready to list your trainings and when they were completed" },
          { id: "qa-6", title: "\"How do you report incidents?\"", description: "Know your incident reporting chain and timelines" },
          { id: "qa-7", title: "\"Show me where [X document] is\"", description: "Know your filing system and be able to locate documents quickly" },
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
          { id: "before-1", title: "Confirm staff schedule", description: "Ensure your best staff are scheduled during likely visit times", isRequired: true },
          { id: "before-2", title: "Review file organization", description: "Do one final check of all documentation" },
          { id: "before-3", title: "Clean and organize", description: "Ensure the environment is clean and hazard-free" },
          { id: "before-4", title: "Charge devices", description: "Ensure any tablets, phones for documentation are charged" },
          { id: "before-5", title: "Prepare surveyor workspace", description: "Set up a comfortable area with supplies" },
          { id: "before-6", title: "Get good rest", description: "Don't stay up late preparing - rest is important!" },
        ]
      },
      {
        id: "staff-briefing",
        title: "Staff Briefing Guide",
        description: "What to tell your team before the visit",
        icon: "Users",
        tasks: [
          { id: "brief-1", title: "Explain the process", description: "Brief all staff on what to expect during the survey" },
          { id: "brief-2", title: "Review who answers what", description: "Clarify roles - who handles document requests, questions, etc." },
          { id: "brief-3", title: "Remind about honesty", description: "Emphasize: always be truthful, never guess, it's OK to say 'I don't know'" },
          { id: "brief-4", title: "What NOT to say", description: "Review things to avoid: volunteering extra info, making excuses, complaining" },
          { id: "brief-5", title: "Calm reassurance", description: "Help staff understand this is normal and they're prepared" },
        ]
      },
      {
        id: "environment",
        title: "Environment Prep",
        description: "Physical space readiness",
        icon: "Home",
        tasks: [
          { id: "env-1", title: "Safety walkthrough", description: "Check for hazards, proper storage, clear pathways" },
          { id: "env-2", title: "Emergency equipment check", description: "Fire extinguishers, first aid kits, AED if applicable" },
          { id: "env-3", title: "Medication storage verification", description: "Locked, organized, no expired medications" },
          { id: "env-4", title: "Posted items current", description: "Menus, schedules, rights info, emergency numbers" },
          { id: "env-5", title: "Temperature logs current", description: "Refrigerator, freezer, and any other required logs" },
        ]
      },
      {
        id: "med-pass-prep",
        title: "Medication Pass Prep",
        description: "Prepare for live medication observation during the survey",
        icon: "Pill",
        tasks: [
          { id: "med-1", title: "Review the 6 Rights", description: "Right person, medication, dose, time, route, documentation - know these cold", isRequired: true },
          { id: "med-2", title: "Check all MARs for completeness", description: "No blanks, all initials present, PRN follow-ups documented", isRequired: true },
          { id: "med-3", title: "Verify medication counts", description: "Controlled substance counts match documentation exactly" },
          { id: "med-4", title: "Check for expired medications", description: "Remove any expired meds and document disposal properly" },
          { id: "med-5", title: "Practice narrating your process", description: "Quietly explain what you're doing: 'Verifying identity... checking MAR... confirming dose...'", tips: ["Stay calm and methodical", "Follow your normal routine", "Don't rush because you're being watched"] },
          { id: "med-6", title: "Know your refusal protocol", description: "What to do if someone refuses during observation: document, notify, don't force" },
          { id: "med-7", title: "Prepare for questions during pass", description: "Surveyor may ask about specific medications, interactions, or individual preferences" },
          { id: "med-8", title: "Review PRN documentation", description: "PRN meds need: reason given, time given, effectiveness follow-up", tips: ["Follow-up typically within 1 hour", "Document effectiveness or lack thereof", "Know your agency's specific timeframes"] },
          { id: "med-9", title: "Check medication storage temps", description: "Refrigerated meds in range, room temp appropriate, logs current" },
          { id: "med-10", title: "Review recent medication errors", description: "Know about any recent errors and what corrective action was taken" },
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
        id: "morning",
        title: "Morning Checklist",
        description: "Start the day right",
        icon: "Sun",
        tasks: [
          { id: "am-1", title: "Arrive early", description: "Be there before your normal start time" },
          { id: "am-2", title: "Quick environment scan", description: "One final walkthrough for anything out of place" },
          { id: "am-3", title: "Brief on-duty staff", description: "Remind everyone of the plan" },
          { id: "am-4", title: "Have documents ready", description: "Keep commonly requested items accessible" },
          { id: "am-5", title: "Take a breath", description: "Center yourself - you're prepared for this" },
        ]
      },
      {
        id: "donts",
        title: "The DON'T List",
        description: "Critical things to avoid during the survey",
        icon: "XCircle",
        tasks: [
          { id: "dont-1", title: "DON'T volunteer extra information", description: "Answer questions directly without elaborating unnecessarily", isRequired: true },
          { id: "dont-2", title: "DON'T leave surveyor alone with individuals", description: "Always have staff present during interviews", isRequired: true },
          { id: "dont-3", title: "DON'T argue or become defensive", description: "Stay professional even if you disagree" },
          { id: "dont-4", title: "DON'T make excuses", description: "Acknowledge issues and focus on corrective action" },
          { id: "dont-5", title: "DON'T guess or make things up", description: "If you don't know, say so and offer to find out" },
          { id: "dont-6", title: "DON'T badmouth others", description: "Never blame former staff, other agencies, or individuals" },
          { id: "dont-7", title: "DON'T panic", description: "Stay calm - surveys are survivable!" },
        ]
      },
      {
        id: "realtime",
        title: "Real-Time Tips",
        description: "In-the-moment guidance",
        icon: "Lightbulb",
        tasks: [
          { id: "rt-1", title: "Take notes", description: "Document questions asked and your responses" },
          { id: "rt-2", title: "Ask for clarification", description: "If unsure what's being asked, ask them to rephrase" },
          { id: "rt-3", title: "Request breaks as needed", description: "It's OK to ask for a moment to gather information" },
          { id: "rt-4", title: "Keep individuals comfortable", description: "Ensure the people you serve aren't stressed" },
          { id: "rt-5", title: "Stay hydrated and fed", description: "Don't skip meals - you need energy" },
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
          { id: "cited-1", title: "Don't panic", description: "Citations are common and correctable - this isn't the end" },
          { id: "cited-2", title: "Read citations carefully", description: "Understand exactly what was cited and why" },
          { id: "cited-3", title: "Document your perspective", description: "Write down any context or disagreements while fresh" },
          { id: "cited-4", title: "Notify appropriate parties", description: "Inform your supervisor, county board, or others as required" },
          { id: "cited-5", title: "Begin POC immediately", description: "Start drafting your Plan of Correction right away" },
          { id: "cited-6", title: "Gather evidence", description: "Collect any documentation that supports your position" },
        ]
      },
      {
        id: "poc-start",
        title: "POC Quick Start",
        description: "Get your Plan of Correction started",
        icon: "FileEdit",
        tasks: [
          { id: "poc-1", title: "Use the POC Helper", description: "Navigate to the POC Helper tool for guided assistance" },
          { id: "poc-2", title: "Address root cause", description: "Identify WHY the issue occurred, not just what happened" },
          { id: "poc-3", title: "Create specific corrective actions", description: "Be detailed about what will change" },
          { id: "poc-4", title: "Assign responsibility", description: "Who will ensure the correction happens?" },
          { id: "poc-5", title: "Set realistic timelines", description: "Be honest about how long corrections will take" },
        ]
      },
      {
        id: "celebrate",
        title: "Celebrate or Debrief",
        description: "Either way, acknowledge the work",
        icon: "Trophy",
        tasks: [
          { id: "cel-1", title: "If no citations: Celebrate!", description: "Acknowledge the team's hard work and preparation" },
          { id: "cel-2", title: "Document lessons learned", description: "What went well? What could improve for next time?" },
          { id: "cel-3", title: "Thank your team", description: "Everyone who contributed deserves recognition" },
          { id: "cel-4", title: "Reset for ongoing compliance", description: "Don't let things slip - maintain your systems" },
          { id: "cel-5", title: "Share your success", description: "Use the transformation sharing feature to celebrate!" },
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
