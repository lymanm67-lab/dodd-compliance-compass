// HR Hub Data - Inspired by "Harmony in the Hustle" by Dr. Lyman Montgomery
// Comprehensive HR guidance for DD agency operations

export interface HRTopic {
  id: string;
  title: string;
  icon: string;
  description: string;
  keyPrinciples: string[];
  scenarios: HRScenario[];
  bestPractices: string[];
  pitfalls: HRPitfall[];
  requiredForms?: string[];
  ttsScript: string;
}

export interface HRScenario {
  id: string;
  title: string;
  situation: string;
  correctApproach: string;
  incorrectApproach: string;
  outcome: string;
  keyTakeaway: string;
  exampleSOP?: ExampleSOP;
}

export interface ExampleSOP {
  title: string;
  purpose: string;
  scope: string;
  responsibilities: { role: string; duties: string[] }[];
  procedure: { step: number; action: string; details?: string }[];
  reviewDate: string;
  version: string;
}

export interface HRPitfall {
  title: string;
  description: string;
  prevention: string;
}

export const HR_HUB_TOPICS: HRTopic[] = [
  {
    id: "background-checks",
    title: "Background Checks & Rapback",
    icon: "Shield",
    description: "Ensure compliance with Ohio's background check requirements and continuous monitoring through Rapback enrollment",
    keyPrinciples: [
      "All DSPs must complete BCI/FBI background checks before providing unsupervised care",
      "Rapback enrollment provides real-time notification of any new criminal activity",
      "ARCS (Applicant Registry Check System) must be verified for all new hires",
      "Background checks must be renewed according to DODD requirements",
      "Maintain documentation of all background check results in personnel files"
    ],
    scenarios: [
      {
        id: "bg-1",
        title: "New Hire Background Delay",
        situation: "A promising DSP candidate's background check is taking longer than expected. The hiring manager wants to start them on shadowing shifts while waiting for results.",
        correctApproach: "Explain that Ohio law prohibits unsupervised contact with individuals until background checks clear. Offer paid orientation activities like policy review, online training modules, or administrative tasks that don't involve individual contact.",
        incorrectApproach: "Allowing the new hire to shadow 'just to observe' or have any contact with individuals served before background clearance.",
        outcome: "The candidate completed 16 hours of online training while waiting. When their background cleared 3 days later, they were already ahead on required certifications.",
        keyTakeaway: "Never compromise on background check timing—use the waiting period productively for non-contact training."
      },
      {
        id: "bg-2",
        title: "Rapback Alert Received",
        situation: "You receive a Rapback notification that a current employee was arrested for OVI (Operating Vehicle Impaired) over the weekend. They haven't disclosed this to you yet.",
        correctApproach: "Schedule a private meeting with the employee immediately. Approach with facts, not accusations. Review whether this impacts their ability to perform job duties (especially if they transport individuals). Document the conversation and any action taken.",
        incorrectApproach: "Ignoring the notification, waiting to see if the employee discloses it, or immediately terminating without investigation.",
        outcome: "The employee disclosed the situation when asked. Since they didn't transport individuals and it was a first offense, they were placed on a performance improvement plan with a requirement to report all court proceedings.",
        keyTakeaway: "Rapback alerts require prompt, documented response—but investigation before termination protects both the agency and the employee."
      }
    ],
    bestPractices: [
      "Create a tracking system for background check renewal dates",
      "Enroll all employees in Rapback within 30 days of hire",
      "Document every background check in a centralized, secure location",
      "Train supervisors on how to respond to Rapback alerts",
      "Include background check requirements in job postings and offer letters"
    ],
    pitfalls: [
      {
        title: "Allowing 'Supervised' Work Before Clearance",
        description: "Some agencies believe supervised work is acceptable while waiting for background checks. This violates Ohio regulations.",
        prevention: "Create productive non-contact orientation activities. Never allow any individual contact until full clearance."
      },
      {
        title: "Failing to Act on Rapback Alerts",
        description: "Ignoring or delaying response to criminal notifications can create liability and compliance issues.",
        prevention: "Establish a 24-hour response protocol for all Rapback alerts with documented investigation procedures."
      }
    ],
    requiredForms: ["BCI/FBI Request Form", "Rapback Enrollment Form", "ARCS Registry Check"],
    ttsScript: "Background checks and Rapback enrollment are your first line of defense in protecting the individuals you serve. Ohio law is clear: no unsupervised contact until background checks clear completely. Rapback provides continuous monitoring, alerting you to any new criminal activity. Remember, a proactive approach to background screening demonstrates your commitment to safety and compliance."
  },
  {
    id: "recruiting",
    title: "Recruiting & Hiring",
    icon: "UserPlus",
    description: "Build a diverse, qualified workforce using strategic recruitment practices",
    keyPrinciples: [
      "Cast a wide net—use multiple recruitment channels to reach diverse candidates",
      "Write job descriptions that accurately reflect the role and required qualifications",
      "Build a talent pipeline before positions become vacant",
      "Consider cultural fit alongside technical qualifications",
      "Use structured interviews to reduce bias and ensure consistency"
    ],
    scenarios: [
      {
        id: "rec-1",
        title: "Building a Talent Pipeline",
        situation: "Your agency consistently struggles to fill DSP positions, often taking 6-8 weeks to hire. This leads to overtime costs and staff burnout.",
        correctApproach: "Develop relationships with local nursing programs, community colleges, and workforce development agencies. Create an 'always accepting applications' culture. Host quarterly open houses. Build a database of previous applicants who weren't selected but showed promise.",
        incorrectApproach: "Only posting positions when there's an immediate vacancy and relying solely on online job boards.",
        outcome: "After implementing proactive recruiting, average time-to-fill dropped from 6 weeks to 2 weeks. The agency maintained a pool of 10-15 pre-screened candidates at all times.",
        keyTakeaway: "Recruiting is a continuous process, not an event. Build relationships before you need them."
      },
      {
        id: "rec-2",
        title: "Diverse Candidate Outreach",
        situation: "Your workforce doesn't reflect the diversity of the individuals you serve. Family members have commented that they'd like to see more staff who understand their cultural background.",
        correctApproach: "Partner with community organizations, places of worship, and cultural centers in underrepresented communities. Translate job postings into relevant languages. Feature diverse staff in recruitment materials. Examine whether requirements inadvertently screen out qualified candidates.",
        incorrectApproach: "Continuing to post in the same places and hoping different candidates will apply.",
        outcome: "Within one year, workforce diversity increased by 35%. Individual and family satisfaction scores improved, and staff reported better cultural understanding across the team.",
        keyTakeaway: "Intentional outreach to diverse communities strengthens your workforce and improves care quality."
      }
    ],
    bestPractices: [
      "Maintain active job postings even when fully staffed",
      "Create employee referral programs with meaningful incentives",
      "Partner with local schools and training programs",
      "Use social media strategically—show your workplace culture",
      "Track recruitment metrics: time-to-fill, source effectiveness, retention by source"
    ],
    pitfalls: [
      {
        title: "Hiring in Desperation",
        description: "Lowering standards when short-staffed leads to poor hires, higher turnover, and potential compliance issues.",
        prevention: "Maintain minimum qualifications regardless of staffing pressure. A bad hire costs more than overtime."
      },
      {
        title: "Relying on Single Recruitment Source",
        description: "Using only one job board or method limits your candidate pool and creates homogeneous teams.",
        prevention: "Track where your best employees came from and diversify recruitment channels accordingly."
      }
    ],
    ttsScript: "Effective recruiting is proactive, not reactive. The best agencies build talent pipelines before positions become vacant. Remember, hiring in desperation leads to termination frustration. Invest time in building relationships with schools, community organizations, and workforce development agencies. Your recruitment strategy directly impacts your service quality."
  },
  {
    id: "interviewing",
    title: "Interviewing Techniques",
    icon: "MessageSquare",
    description: "Conduct effective, legally compliant interviews that identify the best candidates",
    keyPrinciples: [
      "It's an intake interview, not an interrogation—create a conversational atmosphere",
      "Use behavioral questions that reveal how candidates have handled real situations",
      "Ask the same core questions to all candidates for fair comparison",
      "Listen more than you talk—the candidate should do 70% of the speaking",
      "Take notes during the interview to support objective decision-making"
    ],
    scenarios: [
      {
        id: "int-1",
        title: "Behavioral Interview Excellence",
        situation: "You're interviewing for a DSP position. A candidate says they're 'great with difficult behaviors' but you need to verify this claim.",
        correctApproach: "Ask: 'Tell me about a specific time when you de-escalated a challenging situation. What was happening, what did you do, and what was the result?' Follow up with probing questions: 'What would you do differently if it happened again?'",
        incorrectApproach: "Asking hypothetical questions like 'What would you do if someone became aggressive?' or accepting vague answers like 'I stay calm.'",
        outcome: "The behavioral question revealed the candidate had experience with crisis intervention training and could articulate specific techniques they'd used successfully.",
        keyTakeaway: "Past behavior is the best predictor of future behavior. Always ask for specific examples."
      },
      {
        id: "int-2",
        title: "Avoiding Illegal Questions",
        situation: "During an interview, you notice the candidate is wearing a religious head covering. You're curious about scheduling flexibility around religious observances.",
        correctApproach: "Ask all candidates the same question: 'This position requires flexibility with scheduling, including some weekends and holidays. Are you able to meet that requirement?' Focus on job requirements, not personal beliefs.",
        incorrectApproach: "Asking about their religious practices, what holidays they observe, or making assumptions about availability based on appearance.",
        outcome: "The candidate confirmed they could meet scheduling requirements. The interview remained legally compliant and professionally respectful.",
        keyTakeaway: "Focus on job requirements, not personal characteristics. Ask the same questions of all candidates."
      }
    ],
    bestPractices: [
      "Prepare structured interview questions in advance",
      "Use a consistent rating scale for all candidates",
      "Include scenario-based questions relevant to DD services",
      "Have multiple interviewers when possible to reduce bias",
      "Allow candidates to ask questions—their questions reveal priorities"
    ],
    pitfalls: [
      {
        title: "The Halo Effect",
        description: "One positive trait (like enthusiasm) overshadows the need to evaluate all competencies.",
        prevention: "Use structured scoring rubrics that evaluate each competency separately."
      },
      {
        title: "Talking Too Much",
        description: "Interviewers who dominate the conversation learn little about the candidate.",
        prevention: "Follow the 70/30 rule: candidates should talk 70% of the time."
      }
    ],
    ttsScript: "Remember, it's an intake interview, not an interrogation. Your goal is to create a comfortable environment where candidates can authentically share their experiences. Use behavioral questions that ask about specific past situations. Past behavior predicts future performance better than hypothetical scenarios. Listen actively, take notes, and evaluate candidates against consistent criteria."
  },
  {
    id: "investigations",
    title: "Workplace Investigations",
    icon: "Search",
    description: "Conduct thorough, fair, and legally defensible workplace investigations",
    keyPrinciples: [
      "Investigate promptly—delay can compromise evidence and credibility",
      "Maintain confidentiality to the extent possible while being honest about limitations",
      "Document everything: who, what, when, where, and how",
      "Interview witnesses separately and ask open-ended questions",
      "Reach conclusions based on facts, not assumptions or emotions"
    ],
    scenarios: [
      {
        id: "inv-1",
        title: "He Said, She Said Situation",
        situation: "An employee reports that a coworker made inappropriate comments. The accused employee denies it. There are no other witnesses.",
        correctApproach: "Interview both parties separately using the same structured questions. Ask for specific details: exact words used, date, time, location, what happened immediately before and after. Look for corroborating evidence: text messages, schedule records, anyone who saw them together that day. Assess credibility based on specificity, consistency, and demeanor.",
        incorrectApproach: "Concluding 'we can't prove anything' without thorough investigation, or assuming one party is lying based on personal impressions.",
        outcome: "Investigation revealed the accused had made similar comments to another employee who hadn't reported. The pattern supported the complainant's account, leading to corrective action.",
        keyTakeaway: "Most investigations don't have smoking-gun evidence. Thorough investigation often reveals patterns that support conclusions."
      },
      {
        id: "inv-2",
        title: "Anonymous Complaint",
        situation: "You receive an anonymous letter alleging that a supervisor is falsifying timecards for a favorite employee.",
        correctApproach: "Investigate the allegation regardless of anonymity. Review timecard records, compare to schedules, interview the supervisor and employee separately about their documentation practices. Document your investigation process thoroughly.",
        incorrectApproach: "Dismissing anonymous complaints as 'probably just a disgruntled employee' or confronting the supervisor with the anonymous letter.",
        outcome: "Timecard review revealed discrepancies between scheduled hours and hours paid. The supervisor admitted to 'rounding up' for the employee. Both received corrective action.",
        keyTakeaway: "Anonymous complaints deserve investigation. The allegation's validity matters more than who made it."
      }
    ],
    bestPractices: [
      "Create an investigation checklist to ensure thoroughness",
      "Separate witnesses to prevent collaboration on stories",
      "Ask open-ended questions: 'Tell me what happened' not 'Did they yell at you?'",
      "Document witness demeanor and credibility factors",
      "Consult legal counsel for serious allegations before taking action"
    ],
    pitfalls: [
      {
        title: "Confirmation Bias",
        description: "Investigating to prove what you already believe rather than to find the truth.",
        prevention: "Actively seek information that could disprove your initial theory. Interview all relevant witnesses."
      },
      {
        title: "Promising Confidentiality You Can't Keep",
        description: "Telling complainants 'this will stay between us' when the accused has a right to respond.",
        prevention: "Be honest: 'I'll keep this as confidential as possible, but I may need to share some information to investigate properly.'"
      }
    ],
    requiredForms: ["Investigation Documentation Template", "Witness Statement Form", "Investigation Findings Report"],
    ttsScript: "Workplace investigations require focus, fairness, and documentation. Investigate promptly because delay compromises evidence and credibility. Interview witnesses separately using open-ended questions. Your job is to find facts, not to prove a predetermined conclusion. Document everything thoroughly—if it's not written down, it didn't happen."
  },
  {
    id: "due-process",
    title: "Due Process & Discipline",
    icon: "Scale",
    description: "Apply consistent, fair discipline that changes behavior while protecting employee rights",
    keyPrinciples: [
      "Discipline should change behavior, not punish the person",
      "Apply rules consistently—similar situations should have similar outcomes",
      "Give employees opportunity to respond before finalizing decisions",
      "Document the reason for discipline and the expected improvement",
      "Progressive discipline builds a defensible record if termination becomes necessary"
    ],
    scenarios: [
      {
        id: "dp-1",
        title: "The Pre-Disciplinary Meeting",
        situation: "Documentation shows a DSP has been late three times in one month. You're planning to issue a written warning.",
        correctApproach: "Schedule a pre-disciplinary meeting. State the facts: 'Our records show you were late on [dates]. Before I make any decisions, I want to hear your perspective. Is there anything you'd like to share?' Listen fully before responding. Consider mitigating factors. Then issue appropriate discipline with clear expectations.",
        incorrectApproach: "Leaving a written warning on the employee's desk without discussion, or ambushing them with discipline without opportunity to respond.",
        outcome: "The employee explained they'd started caring for an elderly parent and were struggling with the morning routine. Together, you adjusted their schedule to start 30 minutes later, solving the problem without formal discipline.",
        keyTakeaway: "Due process means hearing the employee's side before deciding. Sometimes the 'problem' has a reasonable solution."
      },
      {
        id: "dp-2",
        title: "Consistency Challenge",
        situation: "You're about to terminate an employee for their third no-call, no-show. Another supervisor mentions that a different employee had four no-call, no-shows last year and only received a final warning.",
        correctApproach: "Review the previous situation thoroughly. Understand why different action was taken. If truly inconsistent, either adjust your planned action to match precedent OR document clear reasons why this situation is different (such as policy changes or additional factors).",
        incorrectApproach: "Proceeding with termination while ignoring the inconsistency, creating potential discrimination claims.",
        outcome: "Review revealed the previous employee had documented FMLA-qualifying absences. Your current employee had no such documentation. The situations were legitimately different, and you documented this distinction before proceeding.",
        keyTakeaway: "Consistency doesn't mean identical treatment—it means similar situations get similar outcomes. Document why situations differ."
      }
    ],
    bestPractices: [
      "Always conduct a pre-disciplinary meeting before issuing discipline",
      "Review past discipline for similar situations before acting",
      "Focus on behavior change, not punishment",
      "Put discipline in writing with clear expectations and timelines",
      "Follow up to acknowledge improvement or address continued issues"
    ],
    pitfalls: [
      {
        title: "Skipping Steps in Progressive Discipline",
        description: "Jumping from verbal warning to termination without documentation creates legal exposure.",
        prevention: "Follow your progressive discipline policy. Document each step. Only skip steps for egregious violations as outlined in policy."
      },
      {
        title: "Discipline Without Due Process",
        description: "Making decisions before hearing the employee's side violates fairness principles and may violate policy.",
        prevention: "Always give employees opportunity to respond before finalizing discipline decisions."
      }
    ],
    requiredForms: ["Pre-Disciplinary Meeting Notice", "Written Warning Template", "Performance Improvement Plan"],
    ttsScript: "Due process protects both the employee and the organization. Before issuing any discipline, give the employee opportunity to share their perspective. You might learn something that changes your approach. Discipline should change behavior, not punish people. Apply rules consistently, document thoroughly, and focus on clear expectations for improvement."
  },
  {
    id: "documentation",
    title: "Corrective Action Documentation",
    icon: "FileEdit",
    description: "Create clear, defensible documentation that supports performance management",
    keyPrinciples: [
      "If it's not written, did it happen? Documentation creates the official record",
      "Be specific: include dates, times, exact behaviors, and impact",
      "Avoid opinions and emotions—stick to observable facts",
      "Document both problems AND positive changes",
      "Keep documentation contemporaneous—write it when it happens"
    ],
    scenarios: [
      {
        id: "doc-1",
        title: "The Vague Write-Up",
        situation: "A supervisor brings you a write-up that says: 'Employee has a bad attitude and is not a team player. This is unacceptable.'",
        correctApproach: "Coach the supervisor to rewrite with specifics: 'On March 15, during the team meeting, employee interrupted three colleagues, said \"that's a stupid idea\" when the scheduling change was discussed, and left the meeting 10 minutes early without explanation. This behavior disrupted the meeting and discouraged other staff from sharing ideas.'",
        incorrectApproach: "Approving the vague write-up because you know the employee is difficult, or requiring so much documentation that supervisors stop documenting at all.",
        outcome: "The revised documentation was specific, factual, and defensible. The employee couldn't argue with specific behaviors and dates, and understood exactly what needed to change.",
        keyTakeaway: "Good documentation answers: What happened? When? What was the impact? What needs to change?"
      },
      {
        id: "doc-2",
        title: "Documenting Patterns",
        situation: "An employee has had 6 call-offs in 3 months. Each individual absence was excused, but the pattern is affecting operations.",
        correctApproach: "Document the pattern with specifics: 'Since January 1, you have called off on [list dates]. While each absence was approved, the cumulative effect has resulted in [specific impacts: overtime costs, coverage gaps, delayed services]. This pattern is concerning and we need to discuss how to improve attendance reliability.'",
        incorrectApproach: "Ignoring the pattern because each absence was individually excused, or disciplining for absences that were legitimately approved.",
        outcome: "The attendance conversation revealed the employee was struggling with a chronic health condition. Together, you explored FMLA and schedule accommodations that improved attendance while supporting the employee.",
        keyTakeaway: "You can address patterns even when individual incidents were excused. Focus on the impact and work toward solutions."
      }
    ],
    bestPractices: [
      "Write documentation within 24 hours while details are fresh",
      "Use the 'newspaper test'—would this look fair and factual if published?",
      "Include the employee's response in the documentation",
      "Document positive changes and improvements, not just problems",
      "Keep personnel files organized and secure"
    ],
    pitfalls: [
      {
        title: "Emotional Language",
        description: "Using words like 'always,' 'never,' 'attitude problem,' or 'unprofessional' without specifics is indefensible.",
        prevention: "Replace opinions with observations. Instead of 'bad attitude,' describe specific behaviors and their impact."
      },
      {
        title: "Retroactive Documentation",
        description: "Writing up old incidents when you want to terminate creates suspicion of manufactured evidence.",
        prevention: "Document issues as they occur. If past incidents weren't documented, acknowledge this limitation."
      }
    ],
    requiredForms: ["Corrective Action Form", "Coaching Conversation Log", "Performance Documentation Template"],
    ttsScript: "Documentation is your organizational memory. If it's not written down, it didn't happen—at least not in any way that helps you later. Be specific: include dates, exact behaviors, and impact. Avoid emotional language and opinions. Focus on observable facts. Document positive changes too, not just problems. Good documentation protects the organization and ensures fair treatment for employees."
  },
  {
    id: "hr-policies",
    title: "HR Policies & Compliance",
    icon: "BookOpen",
    description: "Develop and maintain policies that guide consistent decision-making",
    keyPrinciples: [
      "Policies should be clear enough that employees know what's expected",
      "Review policies annually to ensure they reflect current practice and law",
      "Train supervisors on policy interpretation and application",
      "Apply policies consistently—exceptions create precedent",
      "Document policy acknowledgment for all employees"
    ],
    scenarios: [
      {
        id: "pol-1",
        title: "The Outdated Policy",
        situation: "An employee challenges a policy that hasn't been updated since 2018. They argue it doesn't reflect current DODD requirements or your actual practice.",
        correctApproach: "Acknowledge the concern. Review the policy against current regulations and actual practice. If updates are needed, revise the policy through proper channels. Communicate changes to all staff. In the meantime, clarify what current expectations are.",
        incorrectApproach: "Rigidly enforcing outdated policy language or ignoring policies that aren't followed anyway.",
        outcome: "Policy review revealed several provisions that contradicted current DODD requirements. The agency updated 12 policies and implemented annual review cycles.",
        keyTakeaway: "Policies should be living documents. Regular review prevents compliance gaps and employee confusion."
      },
      {
        id: "pol-2",
        title: "Policy Exception Request",
        situation: "A high-performing employee requests an exception to the attendance policy due to a temporary personal situation. Your policy says 'no exceptions.'",
        correctApproach: "Consider whether accommodations are legally required (FMLA, ADA). If not legally required, evaluate whether an exception creates operational problems or unfairness. Document your decision and reasoning either way. If you grant an exception, be prepared to grant similar exceptions in similar situations.",
        incorrectApproach: "Automatically granting the exception because the employee is valued, or automatically denying it because 'policy is policy.'",
        outcome: "The situation qualified for FMLA protection, which the employee hadn't realized. Proper leave was arranged, protecting both the employee's job and the agency's compliance.",
        keyTakeaway: "Policy exceptions should be thoughtful, documented, and consistently applied. Sometimes 'exceptions' reveal gaps in policy."
      }
    ],
    bestPractices: [
      "Schedule annual policy reviews on a rotating calendar",
      "Include frontline staff input when developing policies",
      "Maintain policy acknowledgment signatures for all employees",
      "Train supervisors on policy interpretation quarterly",
      "Cross-reference policies with current DODD requirements"
    ],
    pitfalls: [
      {
        title: "Policy-Practice Gap",
        description: "Written policies that don't match actual practice create confusion and legal exposure.",
        prevention: "Either update the policy to match practice or enforce the policy as written. Never maintain policies you don't follow."
      },
      {
        title: "Overly Complex Policies",
        description: "Policies with too many exceptions and conditions are difficult to apply consistently.",
        prevention: "Write policies in plain language. If a policy needs many exceptions, consider whether it's the right policy."
      }
    ],
    requiredForms: ["Policy Acknowledgment Form", "Policy Review Checklist", "Policy Exception Request Form"],
    ttsScript: "Effective policies provide clear guidance for consistent decision-making. Review policies annually against current regulations and actual practice. Train supervisors to apply policies fairly and consistently. Remember, exceptions create precedent—if you make an exception once, be prepared to make it again in similar situations."
  },
  {
    id: "sop-creation",
    title: "SOP Development",
    icon: "ClipboardList",
    description: "Create standard operating procedures that ensure consistency and quality",
    keyPrinciples: [
      "SOPs should document the 'how'—step-by-step instructions anyone can follow",
      "Include who is responsible for each step",
      "Write at the reading level of the intended audience",
      "Test SOPs with actual users before finalizing",
      "Build in review dates and version control"
    ],
    scenarios: [
      {
        id: "sop-1",
        title: "The Knowledge Holder Leaves",
        situation: "Your most experienced DSP is retiring next month. They're the only person who really knows how to complete several complex care routines for certain individuals.",
        correctApproach: "Work with the retiring employee to document their processes step-by-step. Video record key procedures with appropriate consent. Have them train others using the new documentation. Test the SOPs by having other staff follow them while the experienced employee observes.",
        incorrectApproach: "Assuming institutional knowledge will somehow transfer naturally or waiting until after they leave to figure out processes.",
        outcome: "Twenty-three detailed care procedures were documented, including specific preferences and techniques for each individual. New staff could provide consistent care even without the retiring employee.",
        keyTakeaway: "Capture institutional knowledge proactively. When someone says 'only I know how to do this,' that's a risk, not a feature.",
        exampleSOP: {
          title: "Knowledge Transfer & Succession Planning SOP",
          purpose: "To ensure critical institutional knowledge is documented and transferred before key personnel departures, preventing service disruption and maintaining care quality.",
          scope: "Applies to all employees with specialized knowledge, unique skills, or exclusive responsibility for critical processes, especially those within 60 days of departure.",
          responsibilities: [
            {
              role: "Departing Employee",
              duties: [
                "Identify all unique processes, routines, and individual-specific knowledge",
                "Participate in documentation sessions and training of replacement staff",
                "Review and approve final SOPs for accuracy"
              ]
            },
            {
              role: "Supervisor/Manager",
              duties: [
                "Initiate knowledge transfer process within 5 days of notice",
                "Schedule documentation and training sessions",
                "Assign successor(s) for knowledge transfer",
                "Verify completion of all transfer activities"
              ]
            },
            {
              role: "Successor Employee(s)",
              duties: [
                "Participate in shadow shifts and hands-on training",
                "Ask clarifying questions and document additional details",
                "Demonstrate competency before departing employee's last day"
              ]
            }
          ],
          procedure: [
            { step: 1, action: "Knowledge Audit", details: "Within 5 days of departure notice, supervisor meets with departing employee to inventory all unique knowledge, processes, and individual-specific care routines." },
            { step: 2, action: "Prioritize Critical Knowledge", details: "Rank items by criticality: (A) Cannot operate without, (B) Important but workarounds exist, (C) Nice to have. Focus on A items first." },
            { step: 3, action: "Schedule Documentation Sessions", details: "Block 2-4 hours per critical process for thorough documentation. Include time for video recording with appropriate consents." },
            { step: 4, action: "Create Step-by-Step Documentation", details: "Document each process with numbered steps, photos/videos, individual preferences, and common issues with solutions." },
            { step: 5, action: "Conduct Training Sessions", details: "Departing employee trains successor(s) using new documentation. Successor follows written steps while departing employee observes." },
            { step: 6, action: "Competency Verification", details: "Successor demonstrates each process independently. Departing employee provides feedback and signs off on competency." },
            { step: 7, action: "Final Review & Handoff", details: "All documentation reviewed for completeness. Files stored in designated location. Emergency contact information obtained if appropriate." }
          ],
          reviewDate: "Annual or upon significant process change",
          version: "1.0"
        }
      },
      {
        id: "sop-2",
        title: "SOP Compliance Failure",
        situation: "An audit reveals that staff aren't following the medication administration SOP. When interviewed, staff say the SOP doesn't match how medications are actually stored in this location.",
        correctApproach: "Don't blame staff for not following an unworkable procedure. Review the SOP with frontline staff to understand the gap. Either modify the physical setup to match the SOP or revise the SOP to reflect safe, compliant practices that work in your setting.",
        incorrectApproach: "Disciplining staff for not following the SOP without understanding why they aren't, or accepting the non-compliance as 'just how things are.'",
        outcome: "The medication storage location was reorganized to match the SOP steps. Staff compliance improved immediately because the procedure now made sense in their environment.",
        keyTakeaway: "If people consistently don't follow an SOP, the problem is often the SOP, not the people. Investigate before disciplining.",
        exampleSOP: {
          title: "Medication Administration SOP",
          purpose: "To ensure safe, accurate, and compliant administration of medications to individuals served, following the Six Rights of Medication Administration.",
          scope: "Applies to all trained staff who administer medications in any program location. Staff must have completed agency medication administration training and passed competency assessment.",
          responsibilities: [
            {
              role: "Medication-Certified Staff",
              duties: [
                "Verify the Six Rights before each administration",
                "Document administration immediately in the MAR",
                "Report and document any errors or refusals",
                "Complete medication counts at shift change"
              ]
            },
            {
              role: "Program Supervisor",
              duties: [
                "Ensure all administering staff have current certification",
                "Conduct monthly medication area audits",
                "Review MARs weekly for completeness and accuracy",
                "Address compliance issues promptly"
              ]
            },
            {
              role: "Nurse/Medical Coordinator",
              duties: [
                "Maintain current medication orders and profiles",
                "Provide training and competency verification",
                "Investigate and document medication errors",
                "Communicate with prescribers as needed"
              ]
            }
          ],
          procedure: [
            { step: 1, action: "Prepare the Environment", details: "Wash hands. Ensure adequate lighting and clean workspace. Gather supplies: MAR, medications, cups, water." },
            { step: 2, action: "Verify Right Individual", details: "Check that you are administering to the correct person. Know who you are serving—do not rely solely on the individual stating their name." },
            { step: 3, action: "Verify Right Medication", details: "Compare medication label to MAR three times: when removing from storage, when preparing, and before administering. Check that medication matches prescription exactly." },
            { step: 4, action: "Verify Right Dose", details: "Confirm the dose on the label matches the MAR. Do not split, crush, or alter medications unless specifically ordered and documented." },
            { step: 5, action: "Verify Right Route", details: "Confirm administration method: oral, topical, inhaled, etc. Follow any special instructions (with food, on empty stomach, etc.)." },
            { step: 6, action: "Verify Right Time", details: "Administer within 60 minutes before or after scheduled time. If outside this window, follow agency protocol for late administration." },
            { step: 7, action: "Administer and Observe", details: "Give medication to individual. Observe that they swallow oral medications. Remain with individual for topical/inhaled medications until complete." },
            { step: 8, action: "Document Immediately", details: "Sign MAR immediately after administration. Never pre-document. Note any refusals, adverse reactions, or PRN effectiveness." },
            { step: 9, action: "Error Reporting", details: "If an error occurs, ensure individual's safety first. Notify supervisor and nurse immediately. Complete incident report within 24 hours." }
          ],
          reviewDate: "Annual or when regulations/processes change",
          version: "2.1"
        }
      }
    ],
    bestPractices: [
      "Involve frontline staff in SOP development—they know the work",
      "Use simple language and numbered steps",
      "Include photos or diagrams for complex procedures",
      "Build in checkpoints and verification steps",
      "Establish clear ownership for SOP maintenance"
    ],
    pitfalls: [
      {
        title: "SOPs Written by Non-Users",
        description: "Procedures written by people who don't do the work often miss critical steps or include impractical requirements.",
        prevention: "Always involve the people who will use the SOP in its development. Test with actual users before finalizing."
      },
      {
        title: "Static SOPs",
        description: "SOPs that aren't updated become obsolete and ignored.",
        prevention: "Include review dates on all SOPs. Assign owners responsible for keeping them current."
      }
    ],
    requiredForms: ["SOP Template", "SOP Review Checklist", "Process Documentation Guide"],
    ttsScript: "Standard Operating Procedures ensure consistent quality regardless of who's performing the task. Write SOPs with the people who do the work—they know what steps are actually needed. Test procedures before finalizing them. Build in regular review cycles because processes change over time."
  },
  {
    id: "termination",
    title: "Termination with Dignity",
    icon: "UserMinus",
    description: "Handle separations professionally, protecting the organization while treating employees with respect",
    keyPrinciples: [
      "The goal is a professional ending, not humiliation or punishment",
      "Preparation prevents problems—know what you'll say and how you'll say it",
      "Be direct but compassionate—avoid excessive explanation or argument",
      "Handle logistics efficiently: final pay, benefits, property return",
      "Protect organizational knowledge and relationships through professional transitions"
    ],
    scenarios: [
      {
        id: "term-1",
        title: "The Difficult Conversation",
        situation: "You need to terminate a DSP who has been with the agency for 3 years but whose performance has not improved despite multiple interventions. They have friends on the team who will be upset.",
        correctApproach: "Prepare thoroughly: have documentation ready, know your talking points, have final paperwork prepared. Be direct: 'We've discussed your performance issues several times, and unfortunately, we haven't seen the improvement we need. Today is your last day.' Allow them to respond briefly, but don't argue or relitigate past decisions. Treat them with dignity throughout.",
        incorrectApproach: "Being vague about the reason, over-explaining to justify the decision, allowing the meeting to become an argument, or handling the termination in a way that humiliates the employee.",
        outcome: "The termination meeting lasted 15 minutes. The employee was upset but understood the decision wasn't a surprise. They were allowed to say goodbye to colleagues and left with their dignity intact.",
        keyTakeaway: "Termination is hard but doesn't have to be brutal. Be direct, be brief, be human."
      },
      {
        id: "term-2",
        title: "The Resignation That's Really a Termination",
        situation: "An employee facing performance issues submits a resignation effective in two weeks. You were planning to terminate them this week.",
        correctApproach: "Consider accepting the resignation. This often results in a cleaner ending—the employee saves face, and you achieve your goal. However, if there are serious conduct issues or you need them out immediately, you can accept the resignation effective immediately.",
        incorrectApproach: "Rejecting the resignation to 'fire them anyway,' or keeping them for two weeks when there are serious performance or conduct concerns.",
        outcome: "The resignation was accepted effective immediately with two weeks' pay in lieu of notice. The employee departed gracefully, and both parties avoided a contentious termination.",
        keyTakeaway: "Sometimes the best termination is a resignation. Focus on the outcome, not on 'winning.'"
      }
    ],
    bestPractices: [
      "Conduct terminations early in the week (not Friday) and early in the day",
      "Have a witness present for all termination meetings",
      "Prepare all paperwork in advance: final check, COBRA information, separation agreement if applicable",
      "Escort the employee to collect personal belongings, not as punishment but for closure",
      "Communicate appropriately with remaining staff without violating confidentiality"
    ],
    pitfalls: [
      {
        title: "The Public Termination",
        description: "Terminating employees in view of others, walking them out in handcuffs-style, or making a spectacle.",
        prevention: "Conduct terminations in private. Allow dignified departure. Other employees are watching how you treat people."
      },
      {
        title: "The Endless Explanation",
        description: "Over-explaining the decision, arguing with the employee, or relitigating past incidents.",
        prevention: "Prepare 2-3 sentences explaining the decision. Deliver them, then move to logistics. You don't need the employee to agree."
      }
    ],
    requiredForms: ["Termination Checklist", "Exit Interview Form", "Final Pay Authorization", "Property Return Form"],
    ttsScript: "Termination is never easy, but it can be handled with dignity and professionalism. Preparation is key: know what you'll say, have paperwork ready, and have a witness present. Be direct but compassionate. The goal is a professional ending, not punishment. Remember, remaining employees are watching how you treat people—terminations done poorly damage trust with everyone."
  }
];

// Demo scenarios for the HR Hub
export const HR_DEMO_SCENARIOS = {
  "background-checks": {
    currentStatus: "active",
    pendingChecks: 2,
    expiringRapback: 3,
    lastAuditDate: "2025-11-15",
    complianceScore: 94
  },
  "recruiting": {
    openPositions: 3,
    applicantsInPipeline: 12,
    averageTimeToFill: "18 days",
    topSources: ["Indeed", "Employee Referral", "Local College"]
  },
  "investigations": {
    openCases: 1,
    closedThisMonth: 2,
    averageResolutionDays: 8,
    pendingInterviews: 3
  },
  "discipline": {
    activeWarnings: 4,
    activePIPs: 2,
    recentTerminations: 1,
    pendingReviews: 3
  },
  "documentation": {
    pendingReviews: 5,
    overdueEvaluations: 2,
    recentDocumentation: 8,
    complianceRate: 87
  }
};

export const HR_QUICK_REFERENCE = [
  {
    title: "Investigation Timeline",
    items: [
      "Day 1: Receive complaint, secure evidence, separate parties if needed",
      "Day 2-5: Interview complainant, respondent, and witnesses",
      "Day 6-8: Review documentation, assess credibility, reach conclusions",
      "Day 9-10: Document findings, determine action, communicate results"
    ]
  },
  {
    title: "Progressive Discipline Steps",
    items: [
      "Step 1: Verbal coaching (documented)",
      "Step 2: Written warning",
      "Step 3: Final written warning / PIP",
      "Step 4: Termination"
    ]
  },
  {
    title: "Background Check Timeline",
    items: [
      "Before hire: BCI/FBI fingerprint submission",
      "Within 30 days: Rapback enrollment",
      "Ongoing: Monitor for Rapback alerts",
      "Per policy: Renewal background checks"
    ]
  }
];

// Termination Letter Templates
export interface TerminationLetter {
  id: string;
  type: "attendance" | "performance" | "behavior" | "rif";
  title: string;
  category: string;
  description: string;
  letterTemplate: string;
  keyElements: string[];
  warnings: string[];
}

export const TERMINATION_LETTER_TEMPLATES: TerminationLetter[] = [
  {
    id: "term-attendance",
    type: "attendance",
    title: "Termination for Attendance Issues",
    category: "Policy Violation",
    description: "Use when an employee has exceeded absence limits or has a pattern of unexcused absences despite prior warnings.",
    letterTemplate: `[AGENCY LETTERHEAD]

[Date]

CONFIDENTIAL - HAND DELIVERED

[Employee Name]
[Employee Address]
[City, State ZIP]

RE: Notice of Employment Termination - Attendance Policy Violation

Dear [Employee Name]:

This letter serves as official notice that your employment with [Agency Name] is terminated effective [Date], due to excessive absenteeism in violation of agency attendance policy.

As documented in your personnel file:
• On [Date], you received a verbal warning regarding attendance concerns
• On [Date], you received a written warning after [X] unexcused absences
• On [Date], you received a final written warning specifying that further attendance issues would result in termination
• Since your final warning, you have accumulated [X] additional unexcused absences on [dates]

Despite multiple opportunities to correct this pattern, your attendance has not improved to meet the requirements of your position. Consistent attendance is essential to providing quality services to the individuals we serve and to support your coworkers who depend on reliable staffing.

Effective immediately:
• Your final paycheck, including payment for [X] hours of accrued PTO, will be [mailed to your address / available for pickup]
• Your health insurance coverage will end on [Date]. You will receive COBRA continuation information under separate cover
• Please return all agency property including [keys, badge, uniform, etc.] to [Name/Location]

You may be eligible for unemployment benefits. We will respond promptly to any verification requests from the Ohio Department of Job and Family Services.

If you have questions regarding your final pay or benefits, please contact [HR Contact] at [phone/email].

We wish you success in your future endeavors.

Sincerely,

[Supervisor/HR Name]
[Title]
[Agency Name]

cc: Personnel File
Enclosure: Final Pay Information, COBRA Notice`,
    keyElements: [
      "Reference specific policy violated",
      "Document progressive discipline history with dates",
      "State specific attendance violations since last warning",
      "Include final pay and benefits information",
      "List property to be returned",
      "Mention COBRA and unemployment eligibility"
    ],
    warnings: [
      "Ensure all prior warnings are documented in personnel file",
      "Verify FMLA/ADA leave was not improperly counted as absences",
      "Check if absences were related to protected leave",
      "Have witness present when delivering letter"
    ]
  },
  {
    id: "term-performance",
    type: "performance",
    title: "Termination for Performance Issues",
    category: "Performance",
    description: "Use when an employee has failed to meet job requirements despite coaching, training, and a Performance Improvement Plan.",
    letterTemplate: `[AGENCY LETTERHEAD]

[Date]

CONFIDENTIAL - HAND DELIVERED

[Employee Name]
[Employee Address]
[City, State ZIP]

RE: Notice of Employment Termination - Failure to Meet Performance Standards

Dear [Employee Name]:

This letter serves as official notice that your employment with [Agency Name] is terminated effective [Date], due to failure to meet the performance requirements of your [Job Title] position despite documented improvement efforts.

Performance History:
• On [Date], your supervisor discussed performance concerns regarding [specific issues]
• On [Date], you received a written performance warning outlining required improvements
• On [Date], you were placed on a 60-day Performance Improvement Plan (PIP) with specific, measurable goals including:
  - [Goal 1]
  - [Goal 2]
  - [Goal 3]
• During weekly check-ins, you were provided with coaching, resources, and feedback
• At the conclusion of your PIP on [Date], the following goals remained unmet:
  - [Unmet goal with specific examples]
  - [Unmet goal with specific examples]

We have made significant efforts to support your success, including [additional training, modified duties, extended timelines, etc.]. Despite these interventions, your performance has not reached the level required to fulfill your job responsibilities and maintain the quality of care our individuals deserve.

This decision was not made lightly. However, the individuals we serve depend on consistent, quality support, and we must ensure our staffing meets those needs.

Final Employment Information:
• Your last day of employment is [Date]
• Your final paycheck will include [X] hours of accrued PTO and will be [mailed/available]
• Health insurance coverage ends [Date]; COBRA information will be sent separately
• Please return [agency property] to [location] by [date]

You are encouraged to apply for unemployment benefits. We will respond to verification requests promptly and factually.

For questions about final pay or benefits, contact [HR Contact] at [phone/email].

Sincerely,

[Supervisor Name]
[Title]
[Agency Name]

cc: Personnel File
Enclosures: Final Pay Summary, COBRA Notice, PIP Documentation Summary`,
    keyElements: [
      "Document specific performance deficiencies",
      "Reference PIP goals and outcomes",
      "Show efforts made to support improvement",
      "Connect performance to service quality",
      "Include clear separation logistics",
      "Maintain professional, non-punitive tone"
    ],
    warnings: [
      "Ensure PIP goals were specific, measurable, and achievable",
      "Verify employee received adequate training and resources",
      "Check that feedback was documented consistently",
      "Consider if performance issues relate to a disability requiring accommodation"
    ]
  },
  {
    id: "term-harassment",
    type: "behavior",
    title: "Termination for Sexual Harassment",
    category: "Serious Misconduct",
    description: "Use following a thorough investigation that substantiates sexual harassment allegations. Consult legal counsel before delivery.",
    letterTemplate: `[AGENCY LETTERHEAD]

[Date]

CONFIDENTIAL - HAND DELIVERED

[Employee Name]
[Employee Address]
[City, State ZIP]

RE: Notice of Immediate Employment Termination - Policy Violation

Dear [Employee Name]:

This letter serves as official notice that your employment with [Agency Name] is terminated effective immediately, [Date], due to serious violation of agency policy.

Following a thorough investigation into allegations of workplace misconduct, we have determined that your conduct violated [Agency Name]'s Workplace Harassment Policy and Code of Conduct. Specifically, the investigation concluded that you engaged in conduct that created a hostile work environment for [a coworker/coworkers].

The behaviors substantiated through our investigation are inconsistent with our agency's values, policies, and legal obligations to provide a workplace free from harassment. Given the serious nature of these findings, termination is the appropriate response.

This decision is final and not subject to appeal.

Separation Terms:
• Your employment ends effective immediately as of [Date and Time]
• Your final paycheck, including any accrued PTO, will be mailed to your address on file
• Health insurance coverage terminates [Date]. COBRA information will be mailed separately
• All agency property must be returned immediately, including [badge, keys, equipment]
• You are not to contact any current employees regarding this matter or your employment

A representative will escort you to collect personal belongings from your workspace. 

Questions regarding final pay may be directed to [HR Contact] at [phone]. We will provide only dates of employment and job title in response to reference requests.

Sincerely,

[HR Director/Executive Director Name]
[Title]
[Agency Name]

cc: Personnel File (Investigation Report Maintained Separately)`,
    keyElements: [
      "Reference policy violated without detailed allegations in letter",
      "State investigation was conducted",
      "Make termination effective immediately",
      "Restrict contact with employees",
      "Limit reference information",
      "Keep investigation details in separate confidential file"
    ],
    warnings: [
      "CONSULT LEGAL COUNSEL before delivery",
      "Ensure investigation was thorough, documented, and fair",
      "Have witness present - ideally HR and supervisor",
      "Be prepared for emotional reaction; have security plan",
      "Do not provide detailed findings in termination letter",
      "Protect confidentiality of complainant(s)"
    ]
  },
  {
    id: "term-client-misconduct",
    type: "behavior",
    title: "Termination for Misconduct Toward Individual Served",
    category: "Serious Misconduct",
    description: "Use when an employee has been rude, disrespectful, or engaged in verbal/emotional abuse toward an individual served. Immediate termination is often appropriate.",
    letterTemplate: `[AGENCY LETTERHEAD]

[Date]

CONFIDENTIAL - HAND DELIVERED

[Employee Name]
[Employee Address]
[City, State ZIP]

RE: Notice of Immediate Employment Termination - Violation of Individual Rights

Dear [Employee Name]:

This letter serves as official notice that your employment with [Agency Name] is terminated effective immediately, [Date], due to conduct that violated the rights and dignity of an individual we serve.

On [Date], you engaged in behavior toward [Individual's initials or "an individual served"] that was inconsistent with our mission, policies, and the standards required of Direct Support Professionals. Specifically, [brief factual description without excessive detail: "you spoke to the individual in a demeaning and disrespectful manner" or "your conduct caused distress to the individual"].

This conduct violates:
• [Agency Name] Code of Conduct
• Individual Rights Policy
• DODD Standards for Direct Support Professionals
• Ohio Administrative Code [cite if applicable]

The individuals we serve are entitled to be treated with dignity and respect at all times. Staff who cannot meet this fundamental requirement cannot continue in their roles. Given the nature of this conduct, termination is immediate.

As required, this incident [has been/will be] reported to [DODD, County Board, MUI, as applicable].

Separation Terms:
• Your employment ends effective immediately
• Final paycheck including accrued PTO will be mailed to your address on file
• Health insurance ends [Date]; COBRA information will follow
• Return all agency property immediately to [location]
• Do not contact individuals served, their families, or current staff regarding this matter

For questions about final pay, contact [HR Contact] at [phone].

Sincerely,

[Executive Director/HR Director Name]
[Title]
[Agency Name]

cc: Personnel File
cc: [County Board SSA / DODD as applicable - if required by incident type]`,
    keyElements: [
      "Reference rights violation without sensationalizing",
      "Connect to agency mission and individual dignity",
      "Cite applicable policies and regulations",
      "Note required reporting (MUI, County Board)",
      "Prohibit contact with individuals and families",
      "Make effective immediately"
    ],
    warnings: [
      "File MUI/UI report if required before or concurrent with termination",
      "Consult with County Board SSA if incident is reportable",
      "Document the incident thoroughly in separate investigation file",
      "Consider if conduct rises to level requiring notification to registry",
      "Ensure individual served has support following incident"
    ]
  },
  {
    id: "term-rif-budget",
    type: "rif",
    title: "Layoff Due to Budget Reduction / Lack of Work",
    category: "Reduction in Force",
    description: "Use when eliminating positions due to funding cuts, census decline, contract loss, or organizational restructuring. Not based on employee performance.",
    letterTemplate: `[AGENCY LETTERHEAD]

[Date]

[Employee Name]
[Employee Address]
[City, State ZIP]

RE: Notice of Layoff - Position Elimination

Dear [Employee Name]:

It is with regret that I inform you that your position of [Job Title] is being eliminated effective [Date - typically 2 weeks notice or more], due to [budget reductions / reduction in census / loss of contract / organizational restructuring].

This decision is not a reflection of your performance or conduct. [Agency Name] is facing [brief explanation: "a significant reduction in Medicaid reimbursement rates" or "the closure of our Day Services program due to declining enrollment" or "budget constraints requiring workforce reduction"]. As a result, we must reduce staffing levels to align with our current operational needs.

We understand this news is difficult. Please know that this decision was made only after careful consideration of all alternatives.

Support During Transition:
• Your final day of work will be [Date]
• You will receive [2 weeks] pay in lieu of extended notice OR You will continue working through [Date]
• Your final paycheck will include payment for [X] hours of accrued PTO
• Health insurance coverage continues through [Date]. COBRA continuation information will be mailed
• You are encouraged to file for unemployment benefits; we will respond promptly to verify your employment
• We are happy to provide a positive reference for future employment opportunities

If positions become available in the future that match your qualifications, we encourage you to apply. [Optional: We will retain your application on file for [6 months/1 year] for consideration should openings occur.]

We sincerely appreciate your [X years] of dedicated service to [Agency Name] and the individuals we serve. Your contributions to [specific program/team] have been valued.

Please contact [HR Contact] at [phone/email] with questions about final pay, benefits continuation, or references.

With appreciation,

[Executive Director Name]
[Title]
[Agency Name]

cc: Personnel File
Enclosures: Final Pay Information, COBRA Notice, Reference Contact Information`,
    keyElements: [
      "Clearly state this is not performance-related",
      "Explain business reason briefly and honestly",
      "Provide adequate notice when possible",
      "Offer support: references, rehire consideration",
      "Express genuine appreciation for service",
      "Maintain employee dignity throughout"
    ],
    warnings: [
      "Ensure layoff decisions don't disproportionately impact protected classes",
      "Apply consistent criteria for selecting positions to eliminate",
      "Consider seniority, skills, and business needs objectively",
      "Check if WARN Act applies (100+ employees, mass layoff)",
      "Document business justification for position elimination",
      "Consider offering severance in exchange for release of claims"
    ]
  }
];
