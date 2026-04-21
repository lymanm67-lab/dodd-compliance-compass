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
  quizOptions?: {
    correct: string;
    incorrect: string;
    correctHint?: string;
    incorrectHint?: string;
  };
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
        keyTakeaway: "Never compromise on background check timing—use the waiting period productively for non-contact training.",
        quizOptions: {
          correct: "Assign paid orientation tasks like policy review and online training until background clears",
          incorrect: "Allow supervised shadowing since they'll be with experienced staff at all times",
          correctHint: "No individual contact until clearance",
          incorrectHint: "Ohio law makes no exception for supervised contact"
        }
      },
      {
        id: "bg-2",
        title: "Rapback Alert Received",
        situation: "You receive a Rapback notification that a current employee was arrested for OVI (Operating Vehicle Impaired) over the weekend. They haven't disclosed this to you yet.",
        correctApproach: "Schedule a private meeting with the employee immediately. Approach with facts, not accusations. Review whether this impacts their ability to perform job duties (especially if they transport individuals). Document the conversation and any action taken.",
        incorrectApproach: "Ignoring the notification, waiting to see if the employee discloses it, or immediately terminating without investigation.",
        outcome: "The employee disclosed the situation when asked. Since they didn't transport individuals and it was a first offense, they were placed on a performance improvement plan with a requirement to report all court proceedings.",
        keyTakeaway: "Rapback alerts require prompt, documented response—but investigation before termination protects both the agency and the employee.",
        quizOptions: {
          correct: "Meet privately with the employee to discuss, assess job impact, and document the conversation",
          incorrect: "Wait to see if they disclose it themselves before taking any action",
          correctHint: "Prompt response protects the agency",
          incorrectHint: "Delayed response increases liability"
        }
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
        keyTakeaway: "Recruiting is a continuous process, not an event. Build relationships before you need them.",
        quizOptions: {
          correct: "Partner with schools and workforce agencies, maintain ongoing applications, host quarterly open houses",
          incorrect: "Post positions only when vacancies occur and rely on major job boards",
          correctHint: "Proactive recruiting reduces time-to-fill",
          incorrectHint: "Reactive recruiting leads to desperate hiring"
        }
      },
      {
        id: "rec-2",
        title: "Diverse Candidate Outreach",
        situation: "Your workforce doesn't reflect the diversity of the individuals you serve. Family members have commented that they'd like to see more staff who understand their cultural background.",
        correctApproach: "Partner with community organizations, places of worship, and cultural centers in underrepresented communities. Translate job postings into relevant languages. Feature diverse staff in recruitment materials. Examine whether requirements inadvertently screen out qualified candidates.",
        incorrectApproach: "Continuing to post in the same places and hoping different candidates will apply.",
        outcome: "Within one year, workforce diversity increased by 35%. Individual and family satisfaction scores improved, and staff reported better cultural understanding across the team.",
        keyTakeaway: "Intentional outreach to diverse communities strengthens your workforce and improves care quality.",
        quizOptions: {
          correct: "Partner with cultural organizations, translate postings, and review requirements for unintended barriers",
          incorrect: "Keep posting in the same places and hope for different applicants over time",
          correctHint: "Intentional outreach yields results",
          incorrectHint: "Same approach = same results"
        }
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
        keyTakeaway: "Past behavior is the best predictor of future behavior. Always ask for specific examples.",
        quizOptions: {
          correct: "Ask for a specific past example: 'Tell me about a time you de-escalated a challenging situation'",
          incorrect: "Ask a hypothetical: 'What would you do if someone became aggressive?'",
          correctHint: "Past behavior predicts future behavior",
          incorrectHint: "Hypotheticals yield rehearsed answers"
        }
      },
      {
        id: "int-2",
        title: "Avoiding Illegal Questions",
        situation: "During an interview, you notice the candidate is wearing a religious head covering. You're curious about scheduling flexibility around religious observances.",
        correctApproach: "Ask all candidates the same question: 'This position requires flexibility with scheduling, including some weekends and holidays. Are you able to meet that requirement?' Focus on job requirements, not personal beliefs.",
        incorrectApproach: "Asking about their religious practices, what holidays they observe, or making assumptions about availability based on appearance.",
        outcome: "The candidate confirmed they could meet scheduling requirements. The interview remained legally compliant and professionally respectful.",
        keyTakeaway: "Focus on job requirements, not personal characteristics. Ask the same questions of all candidates.",
        quizOptions: {
          correct: "Ask about ability to meet scheduling requirements without mentioning religion",
          incorrect: "Ask which religious holidays they observe to plan coverage",
          correctHint: "Focus on job requirements only",
          incorrectHint: "Religion is a protected class"
        }
      },
      {
        id: "int-3",
        title: "Age Discrimination Trap",
        situation: "An applicant mentions they've been in the field for 30 years. You wonder if they'll be able to keep up with technology requirements and have energy for this physical role.",
        correctApproach: "Focus on job requirements: 'This position requires proficiency with electronic documentation systems and ability to assist with transfers and positioning. Tell me about your experience with these tasks.' Ask about skills and abilities, not age.",
        incorrectApproach: "Asking 'How much longer do you plan to work?' or 'Do you think you can keep up with younger staff?' or commenting 'You'd be working with people half your age.'",
        outcome: "The candidate demonstrated strong technology skills from their current role and described physical capabilities that exceeded requirements. Age assumptions would have caused you to miss an excellent hire.",
        keyTakeaway: "Never make assumptions about capability based on age. Focus on whether they can perform the essential functions of the job.",
        quizOptions: {
          correct: "Ask about their experience with electronic documentation and physical job duties",
          incorrect: "Ask how much longer they plan to work before retirement",
          correctHint: "Assess skills, not assumptions",
          incorrectHint: "Age-related questions violate ADEA"
        }
      },
      {
        id: "int-4",
        title: "Family Status Questions",
        situation: "A candidate mentions she recently moved to the area. You want to know about her support system and whether she'll have childcare issues.",
        correctApproach: "Ask: 'This position may require occasional overtime or schedule changes with short notice. Are you able to meet those requirements?' This addresses the legitimate concern without inquiring about family status.",
        incorrectApproach: "Asking 'Do you have children?' or 'Who will watch your kids when you work evenings?' or 'Are you planning to have more children?' or 'Is your husband supportive of you working these hours?'",
        outcome: "The candidate confirmed flexibility without any discussion of family status. Her personal arrangements are not your business as long as she can meet job requirements.",
        keyTakeaway: "Questions about children, pregnancy plans, marital status, or childcare arrangements are discriminatory. Focus only on whether the candidate can meet scheduling requirements.",
        quizOptions: {
          correct: "Ask if they can meet overtime and schedule change requirements",
          incorrect: "Ask who will watch their children during evening shifts",
          correctHint: "Focus on the job requirement",
          incorrectHint: "Family status is protected"
        }
      },
      {
        id: "int-5",
        title: "Disability Accommodation Inquiry",
        situation: "A candidate arrives using a wheelchair. The DSP position involves assisting individuals with mobility needs, including transfers.",
        correctApproach: "Ask all candidates the same question: 'This position requires assisting individuals with transfers, positioning, and mobility. Can you perform these functions with or without reasonable accommodation?' Let the candidate identify what they can do.",
        incorrectApproach: "Asking 'What's wrong with you?' or 'How did you end up in a wheelchair?' or 'I don't see how you could do this job' or assuming they can't perform duties without asking.",
        outcome: "The candidate explained they had successfully performed similar duties at their previous employer using adaptive equipment. They provided references who confirmed their excellent performance.",
        keyTakeaway: "Never assume a person with a visible disability cannot perform job functions. Ask if they can perform essential functions with or without accommodation—let them tell you what they can do.",
        quizOptions: {
          correct: "Ask if they can perform essential functions with or without reasonable accommodation",
          incorrect: "Express concern about how they could possibly do transfers from a wheelchair",
          correctHint: "Let the candidate explain their capabilities",
          incorrectHint: "Never assume based on disability"
        }
      },
      {
        id: "int-6",
        title: "National Origin and Language",
        situation: "A candidate has an accent and a name you're not sure how to pronounce. You're wondering if communication will be an issue with individuals served and their families.",
        correctApproach: "Ask: 'This position requires clear communication with individuals served, families, and team members. Tell me about a time when you had to communicate complex information to someone. How did you ensure they understood?' Assess communication skills through behavioral questions.",
        incorrectApproach: "Asking 'Where are you from originally?' or 'Is English your first language?' or 'How long have you been in this country?' or commenting 'Your accent might be hard for our clients to understand.'",
        outcome: "The candidate's communication skills were excellent—they demonstrated patience and clarity in explaining complex concepts during the interview itself. Their diverse background was an asset for serving a diverse population.",
        keyTakeaway: "Having an accent is not a job disqualifier. Assess actual communication ability through the interview itself and behavioral questions, not assumptions based on national origin.",
        quizOptions: {
          correct: "Ask a behavioral question about communicating complex information to others",
          incorrect: "Ask where they're from originally to understand their background",
          correctHint: "Assess actual communication skills",
          incorrectHint: "National origin questions are illegal"
        }
      }
    ],
    bestPractices: [
      "Prepare structured interview questions in advance",
      "Use a consistent rating scale for all candidates",
      "Include scenario-based questions relevant to DD services",
      "Have multiple interviewers when possible to reduce bias",
      "Allow candidates to ask questions—their questions reveal priorities",
      "Focus only on ability to perform essential job functions",
      "Ask all candidates the same core questions for fair comparison",
      "Never ask about protected characteristics: age, race, religion, national origin, disability, pregnancy, family status"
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
      },
      {
        title: "Asking Discriminatory Questions",
        description: "Questions about age, family, religion, disability, or national origin expose the agency to discrimination lawsuits.",
        prevention: "Keep a list of prohibited questions visible during interviews. Train all interviewers on legal requirements. Focus only on job-related qualifications."
      },
      {
        title: "Making Assumptions Based on Appearance",
        description: "Prejudging candidates based on visible characteristics leads to missed opportunities and legal exposure.",
        prevention: "Use structured questions and scoring rubrics. Evaluate what candidates say and demonstrate, not how they look."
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
        keyTakeaway: "Most investigations don't have smoking-gun evidence. Thorough investigation often reveals patterns that support conclusions.",
        quizOptions: {
          correct: "Interview both parties separately, gather specific details, and look for corroborating evidence",
          incorrect: "Conclude you can't prove anything since there are no witnesses",
          correctHint: "Patterns often emerge from thorough investigation",
          incorrectHint: "Giving up without investigating creates liability"
        }
      },
      {
        id: "inv-2",
        title: "Anonymous Complaint",
        situation: "You receive an anonymous letter alleging that a supervisor is falsifying timecards for a favorite employee.",
        correctApproach: "Investigate the allegation regardless of anonymity. Review timecard records, compare to schedules, interview the supervisor and employee separately about their documentation practices. Document your investigation process thoroughly.",
        incorrectApproach: "Dismissing anonymous complaints as 'probably just a disgruntled employee' or confronting the supervisor with the anonymous letter.",
        outcome: "Timecard review revealed discrepancies between scheduled hours and hours paid. The supervisor admitted to 'rounding up' for the employee. Both received corrective action.",
        keyTakeaway: "Anonymous complaints deserve investigation. The allegation's validity matters more than who made it.",
        quizOptions: {
          correct: "Review timecard records, compare to schedules, and interview parties separately",
          incorrect: "Dismiss it as a disgruntled employee complaint since it's anonymous",
          correctHint: "Validity matters, not the source",
          incorrectHint: "Ignoring allegations increases risk"
        }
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
        keyTakeaway: "Due process means hearing the employee's side before deciding. Sometimes the 'problem' has a reasonable solution.",
        quizOptions: {
          correct: "Schedule a meeting to present facts and hear the employee's perspective before deciding",
          incorrect: "Leave the written warning on their desk to avoid an uncomfortable conversation",
          correctHint: "Due process requires hearing their side",
          incorrectHint: "No opportunity to respond violates fairness"
        }
      },
      {
        id: "dp-2",
        title: "Consistency Challenge",
        situation: "You're about to terminate an employee for their third no-call, no-show. Another supervisor mentions that a different employee had four no-call, no-shows last year and only received a final warning.",
        correctApproach: "Review the previous situation thoroughly. Understand why different action was taken. If truly inconsistent, either adjust your planned action to match precedent OR document clear reasons why this situation is different (such as policy changes or additional factors).",
        incorrectApproach: "Proceeding with termination while ignoring the inconsistency, creating potential discrimination claims.",
        outcome: "Review revealed the previous employee had documented FMLA-qualifying absences. Your current employee had no such documentation. The situations were legitimately different, and you documented this distinction before proceeding.",
        keyTakeaway: "Consistency doesn't mean identical treatment—it means similar situations get similar outcomes. Document why situations differ.",
        quizOptions: {
          correct: "Review the previous case and document why the situations are different before proceeding",
          incorrect: "Proceed with termination since the policy is clear about no-call, no-shows",
          correctHint: "Inconsistency creates discrimination claims",
          incorrectHint: "Ignoring precedent exposes the agency"
        }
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
        keyTakeaway: "Good documentation answers: What happened? When? What was the impact? What needs to change?",
        quizOptions: {
          correct: "Coach the supervisor to rewrite with specific dates, behaviors, and impact",
          incorrect: "Approve it since you know the employee is difficult and the supervisor is right",
          correctHint: "Specifics make documentation defensible",
          incorrectHint: "Vague documentation fails in legal proceedings"
        }
      },
      {
        id: "doc-2",
        title: "Documenting Patterns",
        situation: "An employee has had 6 call-offs in 3 months. Each individual absence was excused, but the pattern is affecting operations.",
        correctApproach: "Document the pattern with specifics: 'Since January 1, you have called off on [list dates]. While each absence was approved, the cumulative effect has resulted in [specific impacts: overtime costs, coverage gaps, delayed services]. This pattern is concerning and we need to discuss how to improve attendance reliability.'",
        incorrectApproach: "Ignoring the pattern because each absence was individually excused, or disciplining for absences that were legitimately approved.",
        outcome: "The attendance conversation revealed the employee was struggling with a chronic health condition. Together, you explored FMLA and schedule accommodations that improved attendance while supporting the employee.",
        keyTakeaway: "You can address patterns even when individual incidents were excused. Focus on the impact and work toward solutions.",
        quizOptions: {
          correct: "Document the pattern with dates and specific operational impacts, then discuss solutions",
          incorrect: "Ignore it since each absence was individually approved and excused",
          correctHint: "Patterns matter even when individual incidents are excused",
          incorrectHint: "Cumulative impact still affects operations"
        }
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
        keyTakeaway: "Policies should be living documents. Regular review prevents compliance gaps and employee confusion.",
        quizOptions: {
          correct: "Review the policy against current regulations and revise if needed through proper channels",
          incorrect: "Rigidly enforce the existing policy language since that's what was approved",
          correctHint: "Policies must reflect current law and practice",
          incorrectHint: "Outdated policies create compliance gaps"
        }
      },
      {
        id: "pol-2",
        title: "Policy Exception Request",
        situation: "A high-performing employee requests an exception to the attendance policy due to a temporary personal situation. Your policy says 'no exceptions.'",
        correctApproach: "Consider whether accommodations are legally required (FMLA, ADA). If not legally required, evaluate whether an exception creates operational problems or unfairness. Document your decision and reasoning either way. If you grant an exception, be prepared to grant similar exceptions in similar situations.",
        incorrectApproach: "Automatically granting the exception because the employee is valued, or automatically denying it because 'policy is policy.'",
        outcome: "The situation qualified for FMLA protection, which the employee hadn't realized. Proper leave was arranged, protecting both the employee's job and the agency's compliance.",
        keyTakeaway: "Policy exceptions should be thoughtful, documented, and consistently applied. Sometimes 'exceptions' reveal gaps in policy.",
        quizOptions: {
          correct: "First check if FMLA or ADA applies, then evaluate the request with documented reasoning",
          incorrect: "Grant the exception since they're a high performer and you want to keep them",
          correctHint: "Check legal requirements first",
          incorrectHint: "Favoritism creates precedent problems"
        }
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
        quizOptions: {
          correct: "Document processes step-by-step with the retiring employee and have them train successors",
          incorrect: "Assume knowledge will transfer naturally during their remaining shifts",
          correctHint: "Proactive capture prevents service disruption",
          incorrectHint: "Institutional knowledge doesn't transfer automatically"
        },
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
        quizOptions: {
          correct: "Review the SOP with frontline staff to understand the gap and fix the process or setup",
          incorrect: "Discipline staff for not following the documented procedure",
          correctHint: "Non-compliance often signals process problems",
          incorrectHint: "Punishing without investigating misses root cause"
        },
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
        keyTakeaway: "Termination is hard but doesn't have to be brutal. Be direct, be brief, be human.",
        quizOptions: {
          correct: "Prepare documentation, be direct about the decision, allow brief response, treat with dignity",
          incorrect: "Over-explain the reasoning to justify the decision and avoid conflict",
          correctHint: "Direct and prepared = professional",
          incorrectHint: "Over-explaining invites arguments"
        }
      },
      {
        id: "term-2",
        title: "The Resignation That's Really a Termination",
        situation: "An employee facing performance issues submits a resignation effective in two weeks. You were planning to terminate them this week.",
        correctApproach: "Consider accepting the resignation. This often results in a cleaner ending—the employee saves face, and you achieve your goal. However, if there are serious conduct issues or you need them out immediately, you can accept the resignation effective immediately.",
        incorrectApproach: "Rejecting the resignation to 'fire them anyway,' or keeping them for two weeks when there are serious performance or conduct concerns.",
        outcome: "The resignation was accepted effective immediately with two weeks' pay in lieu of notice. The employee departed gracefully, and both parties avoided a contentious termination.",
        keyTakeaway: "Sometimes the best termination is a resignation. Focus on the outcome, not on 'winning.'",
        quizOptions: {
          correct: "Accept the resignation - you achieve your goal and the employee saves face",
          incorrect: "Reject the resignation so you can fire them and put it on their record",
          correctHint: "Focus on outcome, not 'winning'",
          incorrectHint: "Ego-driven decisions create unnecessary conflict"
        }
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
  },
  {
    id: "employee-evaluations",
    title: "Conducting Employee Evaluations",
    icon: "ClipboardCheck",
    description: "Conduct fair, bias-free performance evaluations using IPAD methodology by Dr. Lyman Montgomery",
    keyPrinciples: [
      "Performance evaluation is ongoing, not just an annual event—document throughout the year",
      "Use standardized criteria tied to job descriptions and measurable outcomes",
      "Avoid evaluation biases that distort ratings and create legal exposure",
      "Give employees opportunity to respond and participate in goal-setting",
      "Focus on behavior change and development, not just rating and ranking"
    ],
    scenarios: [
      {
        id: "eval-1",
        title: "The Leniency Error Trap",
        situation: "You're conducting annual reviews for your team of 8 DSPs. You genuinely like all of them and tend to avoid conflict. Your draft evaluations show everyone rated as 'Exceeds Expectations' across all categories.",
        correctApproach: "Review each competency against specific examples and documentation. Ask yourself: 'What evidence do I have that this person exceeded expectations in THIS area?' Differentiate between solid performance (Meets) and truly exceptional performance (Exceeds). Use the full rating scale—it exists for a reason.",
        incorrectApproach: "Giving everyone high ratings to avoid uncomfortable conversations, to be liked, or because you didn't document issues throughout the year.",
        outcome: "After reflection, you adjusted ratings to reflect actual performance. Two employees truly exceeded expectations and were recognized. Others received 'Meets' ratings with specific feedback on how to grow. Everyone understood where they stood.",
        keyTakeaway: "Leniency Error gives everyone high ratings regardless of actual performance. This demotivates top performers, enables underperformance, and eliminates meaningful feedback."
      },
      {
        id: "eval-2",
        title: "The Recency Error",
        situation: "You're evaluating a DSP who had excellent performance for 10 months but made a significant documentation error last week. Your gut reaction is to rate them poorly.",
        correctApproach: "Review your documentation from the entire evaluation period. Weight performance across all months equally. Address the recent error separately—document it, provide coaching, but don't let it overshadow months of strong performance. Note: 'While recent documentation issues require attention, overall annual performance has been strong.'",
        incorrectApproach: "Basing the entire evaluation on the last few weeks, either positively or negatively, ignoring the rest of the review period.",
        outcome: "The employee received a fair evaluation reflecting their overall strong year, with specific feedback about the recent documentation issue and a plan to improve. They felt the evaluation was fair and were motivated to address the concern.",
        keyTakeaway: "Recency Error focuses only on recent events. Keep notes throughout the year. Evaluate the entire period, addressing recent issues separately from overall performance."
      },
      {
        id: "eval-3",
        title: "The Halo Effect",
        situation: "A DSP is extremely popular with families and individuals served. They have a warm personality and everyone loves them. You're about to give them top ratings across all categories.",
        correctApproach: "Evaluate each competency independently. Being beloved is wonderful, but ask: 'How is their documentation? Do they complete tasks on time? Do they follow behavior support plans accurately?' Rate each area based on evidence for THAT specific competency, not overall likability.",
        incorrectApproach: "Letting one positive trait (being personable) inflate ratings in unrelated areas (documentation, punctuality, following procedures).",
        outcome: "The evaluation revealed the employee was exceptional in interpersonal skills but needed improvement in timely documentation. They appreciated the honest feedback and improved their documentation within 60 days.",
        keyTakeaway: "The Halo Effect lets one favored trait inflate all ratings. Rate each competency separately based on specific evidence for that area."
      },
      {
        id: "eval-4",
        title: "The Horns Effect",
        situation: "A DSP is chronically 5-10 minutes late. This frustrates you. As you write their evaluation, you notice you're rating them low across all categories, even though their actual work quality is excellent.",
        correctApproach: "Rate attendance/punctuality appropriately low—that's a real issue. But evaluate other competencies independently. If their documentation is excellent, rate it as excellent. If their person-centered approach is strong, rate it as strong. Address the tardiness as a specific issue requiring improvement.",
        incorrectApproach: "Letting one negative trait (tardiness) contaminate ratings in unrelated areas where performance is actually good.",
        outcome: "The evaluation accurately reflected the employee's strengths and the specific attendance issue. They appreciated the balanced feedback and worked with you to address the punctuality problem while feeling recognized for their quality work.",
        keyTakeaway: "The Horns Effect lets one disfavored trait lower all ratings unfairly. Evaluate each competency on its own merits, addressing problem areas specifically."
      },
      {
        id: "eval-5",
        title: "The Central Tendency Error",
        situation: "Your organization has had some challenging terminations. You're nervous about giving any ratings at the extremes—too high might create entitlement, too low might trigger complaints. You rate everyone as 'Meets Expectations.'",
        correctApproach: "Use specific criteria and documentation to support ratings at all levels. If someone truly exceeds expectations, document why and rate accordingly. If someone needs improvement, document specifically and rate honestly. Ratings should reflect actual performance, not your comfort level.",
        incorrectApproach: "Clustering everyone in the middle to avoid extremes, conflict, or difficult conversations.",
        outcome: "When you differentiated ratings based on evidence, top performers felt recognized, underperformers understood expectations, and evaluations became meaningful tools for improvement rather than bureaucratic exercises.",
        keyTakeaway: "Central Tendency Error clusters everyone in the middle. This fails to recognize excellence and fails to address problems. Use the full scale based on evidence."
      },
      {
        id: "eval-6",
        title: "90-Day New Hire Evaluation",
        situation: "A new DSP is completing their 90-day probationary period. They're friendly and eager but have been slow to complete required training modules. Their coworkers like them.",
        correctApproach: "Use the 90-Day Evaluation form systematically. Evaluate all IPAD competencies with specific examples. Note strengths (attitude, cooperation) and concerns (training completion, possibly productivity). Determine whether to pass probation, extend it with specific requirements, or end employment. Be honest—probation exists to assess fit.",
        incorrectApproach: "Passing everyone through probation because 'they seem nice' or because you don't want to start recruiting again. Or being overly harsh because they're not yet fully proficient.",
        outcome: "The evaluation revealed training was behind schedule due to staffing issues limiting shadowing opportunities. You extended probation by 30 days with specific training milestones. The employee successfully completed requirements and became a solid team member.",
        keyTakeaway: "The 90-day evaluation should honestly assess whether the employee is on track for success. Probation extensions are appropriate when issues are addressable with time and support."
      }
    ],
    bestPractices: [
      "Document performance examples throughout the year—not just at review time",
      "Use standardized evaluation forms tied to job descriptions",
      "Schedule evaluation meetings with adequate time for two-way discussion",
      "Gather input from multiple sources (colleagues, individuals served, families) when appropriate",
      "Set specific, measurable goals for the next review period",
      "Provide both positive feedback and constructive development areas",
      "Give employees opportunity to respond and add their comments",
      "Review for bias before finalizing—check each rating against specific evidence"
    ],
    pitfalls: [
      {
        title: "Leniency Error",
        description: "Giving everyone high ratings regardless of actual performance to avoid conflict or be liked.",
        prevention: "Require specific documented examples for any rating of 'Exceeds.' Ask: 'What evidence supports this rating?'"
      },
      {
        title: "Recency Error",
        description: "Over-weighting recent events (positive or negative) while ignoring performance during the rest of the review period.",
        prevention: "Keep a running log of performance throughout the year. Review all documentation before writing evaluations."
      },
      {
        title: "Halo Effect",
        description: "Letting one favored trait (like personality) inflate ratings in all areas.",
        prevention: "Rate each competency separately with specific evidence. A great personality doesn't equal great documentation."
      },
      {
        title: "Horns Effect",
        description: "Letting one disfavored trait (like tardiness) lower ratings in unrelated areas.",
        prevention: "Address problem behaviors specifically in their category. Don't let frustration contaminate accurate ratings elsewhere."
      },
      {
        title: "Central Tendency Error",
        description: "Rating everyone in the middle to avoid extremes, conflict, or documentation requirements.",
        prevention: "Use full rating scale with documented justification. Differentiate between good and excellent, and between acceptable and needs improvement."
      },
      {
        title: "Guilt by Association",
        description: "Allowing employee's associations (friends, social groups) to influence performance ratings.",
        prevention: "Evaluate only job-related behaviors and outcomes. Personal associations are irrelevant to performance assessment."
      }
    ],
    requiredForms: ["90-Day New Hire Evaluation (IPAD)", "Annual Employee Evaluation (IPAD)", "Self-Evaluation Form"],
    ttsScript: "Employee evaluations should be fair, documented, and free from bias. The IPAD framework by Dr. Lyman Montgomery provides a systematic approach to assessing performance across key competencies like cooperation, attendance, initiative, dependability, and attitude. Watch out for common evaluation errors: Leniency Error gives everyone high ratings to avoid conflict. Recency Error overweights recent events. The Halo and Horns Effects let single traits distort overall ratings. Central Tendency clusters everyone in the middle. Document throughout the year, rate each competency separately with evidence, and give employees meaningful feedback they can act on."
  },
  {
    id: "file-management",
    title: "File Management & Record Retention",
    icon: "FolderArchive",
    description: "Comprehensive guide to organizing, storing, and retaining personnel, background, investigation, and operational records per DODD, OAC, and federal requirements",
    keyPrinciples: [
      "Different record types have different retention requirements—know the rules for each",
      "Personnel files should be separated from background check and investigation files",
      "HIPAA and confidentiality rules apply to records containing protected health information",
      "Electronic records must be backed up and protected with the same rigor as paper files",
      "Destruction of records must follow secure procedures and be documented",
      "Retention periods continue after employee separation or individual discharge"
    ],
    scenarios: [
      {
        id: "fm-1",
        title: "Audit Request for Former Employee Records",
        situation: "A DODD surveyor requests the personnel file for an employee who left 5 years ago. Your office manager says she 'cleaned out old files' last year to make room. The records were destroyed after only 4 years.",
        correctApproach: "Implement a formal records retention schedule immediately. Personnel records must be retained for at least 7 years after separation per Ohio statute of limitations and federal requirements. Create a retention calendar, train staff on destruction procedures, and never destroy records without written authorization from leadership following the retention schedule.",
        incorrectApproach: "Destroying records simply because the employee left or because storage space is limited, without following a documented retention schedule.",
        outcome: "The agency received a citation for failure to maintain required records. They implemented a comprehensive retention policy with annual audits and never faced this issue again.",
        keyTakeaway: "Never destroy records without a documented retention schedule. When in doubt, keep records longer—storage is cheaper than compliance penalties."
      },
      {
        id: "fm-2",
        title: "Background Check File Organization",
        situation: "During a compliance review, the auditor asks to see background check documentation. Your staff member pulls files from personnel folders, desk drawers, and an email folder. Some checks can't be located at all.",
        correctApproach: "Maintain background check records in a centralized, secure location separate from general personnel files. Create a tracking spreadsheet with check dates, results, and renewal dates. Store physical documents in locked cabinets with limited access. For electronic records, use a secure folder with restricted permissions.",
        incorrectApproach: "Keeping background checks scattered across multiple locations, mixed with other personnel documents, or relying on memory for tracking renewal dates.",
        outcome: "After reorganizing, the agency created a dedicated locked cabinet for background materials and a master tracking spreadsheet. Audits now take minutes instead of hours.",
        keyTakeaway: "Background check records require secure, centralized storage with tracking systems for renewal dates. Accessibility for auditors shouldn't compromise confidentiality."
      },
      {
        id: "fm-3",
        title: "Investigation File Confidentiality Breach",
        situation: "An employee is being investigated for workplace misconduct. While the supervisor is at lunch, another staff member sees the investigation file open on the desk and reads the allegations. The accused employee finds out others know details of the complaint.",
        correctApproach: "Investigation files must be stored separately from personnel files with strict access controls. Only individuals with a legitimate need to know should access investigation materials. Use locked storage, password-protected electronic files, and never leave sensitive documents unattended. Document who accesses investigation files and when.",
        incorrectApproach: "Keeping investigation documents in regular personnel files, leaving them on desks, or sharing details with staff who aren't directly involved in the investigation.",
        outcome: "The confidentiality breach undermined the investigation's integrity and created potential retaliation claims. The agency implemented strict chain of custody procedures for all investigation files.",
        keyTakeaway: "Investigation files require the highest level of confidentiality. Breaches compromise investigations and create legal liability. Control access rigorously."
      },
      {
        id: "fm-4",
        title: "Tax Record Retention After Business Sale",
        situation: "Your agency was sold 4 years ago. The previous owner asks if they can destroy all the old tax and payroll records since the business transferred to new ownership. The IRS audits are the new owner's problem now, right?",
        correctApproach: "Tax and payroll records must be retained for a minimum of 7 years (some recommend 10) regardless of business ownership changes. The sale agreement should specify who retains historical records. Former owners may still have liability for the periods they operated. Consult with a CPA and attorney before destroying any tax-related documents.",
        incorrectApproach: "Assuming business sale transfers all record-keeping responsibility, or destroying tax records simply because the business changed hands.",
        outcome: "When the IRS audited the previous owner for the period before the sale, having retained records allowed proper documentation of compliance. The sale agreement was updated to clarify retention responsibilities.",
        keyTakeaway: "Tax and payroll records should be retained 7-10 years minimum. Business transitions don't eliminate historical retention obligations."
      },
      {
        id: "fm-5",
        title: "Individual Record Request After Discharge",
        situation: "A former individual's guardian calls requesting all records for their family member who transferred to another provider 2 years ago. They need documentation for a legal matter. How long must you retain these records?",
        correctApproach: "Individual records (clinical, service documentation, ISPs) must be retained for 7 years after discharge for adults, and until age 25 (or 7 years after discharge, whichever is longer) for minors. Respond to the request within the timeframe required by HIPAA (30 days). Provide records through proper authorization and release procedures.",
        incorrectApproach: "Destroying individual records shortly after discharge, or refusing to provide records because the individual no longer receives services.",
        outcome: "The agency had retained all records as required and provided complete documentation within 30 days. The guardian successfully used the records for their legal proceeding.",
        keyTakeaway: "Individual service records must be retained 7+ years after discharge. Records belong to individuals—provide them when properly requested."
      },
      {
        id: "fm-6",
        title: "Electronic Records Backup Failure",
        situation: "Your agency's computer crashes and you discover the 'automatic backup' hasn't actually been running for 6 months. EVV records, progress notes, and billing documentation are potentially lost. The IT person says some data might be recoverable—for $8,000.",
        correctApproach: "Implement a documented backup system with regular verification that backups are actually occurring. Use the 3-2-1 rule: 3 copies of data, on 2 different media types, with 1 stored offsite or in the cloud. Test backup restoration quarterly. Electronic records require the same protection as paper records.",
        incorrectApproach: "Assuming automatic backups are working without verification, or relying on a single backup location that could fail simultaneously with primary systems.",
        outcome: "After paying for data recovery, the agency implemented cloud backup with daily verification emails and quarterly restoration tests. They never experienced data loss again.",
        keyTakeaway: "Backup systems only work if you verify them regularly. Electronic records require tested, redundant backup procedures."
      }
    ],
    bestPractices: [
      "Create a written records retention policy with specific timelines for each record type",
      "Use a retention calendar to track when records become eligible for destruction",
      "Separate personnel files from background checks and investigation files",
      "Store confidential records in locked cabinets or password-protected systems",
      "Document all record destruction with dates, types, and authorization",
      "Train staff on proper record handling and confidentiality requirements",
      "Implement regular audits to ensure compliance with retention schedules",
      "Back up electronic records with tested recovery procedures"
    ],
    pitfalls: [
      {
        title: "Premature Destruction",
        description: "Destroying records before retention periods expire, often due to space constraints or lack of awareness.",
        prevention: "Create a retention calendar. Never destroy records without checking the schedule and obtaining written authorization."
      },
      {
        title: "Commingled Files",
        description: "Mixing different record types (personnel, background, investigation) in the same files compromises confidentiality.",
        prevention: "Maintain separate filing systems for each record category with appropriate access controls."
      },
      {
        title: "Unverified Backups",
        description: "Assuming electronic backups are working without regular testing, leading to data loss.",
        prevention: "Test backup restoration quarterly. Verify backup completion daily. Use redundant systems."
      },
      {
        title: "Informal Destruction",
        description: "Throwing away records without proper documentation or secure destruction methods.",
        prevention: "Shred or professionally destroy all confidential records. Document what was destroyed and when."
      }
    ],
    requiredForms: ["Records Retention Schedule", "Record Destruction Authorization Form", "File Access Log", "Backup Verification Checklist"],
    ttsScript: "Proper file management protects your agency, your employees, and the individuals you serve. Different records have different retention requirements. Personnel files must be kept 7 years after separation. Background check records require secure, centralized storage. Investigation files need strict confidentiality controls. Tax and payroll records should be retained 7-10 years. Individual service records stay 7 years after discharge. Always use a documented retention schedule, never destroy records without authorization, and back up electronic records with tested recovery procedures."
  },
  {
    id: "staff-engagement",
    title: "Staff Engagement & Retention",
    icon: "Heart",
    description: "Build a culture of recognition, growth, and career advancement to retain your best employees",
    keyPrinciples: [
      "Recognition is the foundation of engagement—acknowledge effort consistently and meaningfully",
      "Career paths give employees a reason to stay—show them their future with your agency",
      "Professional development demonstrates investment in your team's growth",
      "Fair compensation and benefits compete with market rates",
      "Work-life balance prevents burnout and turnover in demanding caregiving roles",
      "Regular feedback and open communication build trust and loyalty"
    ],
    scenarios: [
      {
        id: "se-1",
        title: "High Performer Considering Leaving",
        situation: "Your best DSP mentions they're considering leaving for a position at another agency that pays $1/hour more. They've been with you for 3 years and are beloved by families.",
        correctApproach: "Schedule a private meeting immediately. Listen to their concerns beyond just pay. Discuss their career goals and what would make them want to stay. Consider a raise, promotion to Lead DSP, or other incentives. Create a retention plan that addresses their specific motivations.",
        incorrectApproach: "Assuming it's only about money and offering a small raise, or letting them go without a conversation because you 'can't compete with other agencies.'",
        outcome: "After learning the DSP wanted more responsibility, the director created a Lead DSP position with training duties, a $2/hour raise, and a path to becoming a trainer. The employee stayed and became the agency's top mentor.",
        keyTakeaway: "Retention requires understanding individual motivations. Money matters, but career growth and recognition often matter more.",
        quizOptions: {
          correct: "Schedule a private meeting to understand their full concerns and discuss career growth options",
          incorrect: "Match the competing offer with a $1/hour raise to keep them",
          correctHint: "Understanding motivations leads to lasting retention",
          incorrectHint: "Matching pay alone doesn't address deeper concerns"
        }
      },
      {
        id: "se-2",
        title: "Low Morale After Difficult Period",
        situation: "After a challenging month with multiple call-offs, a complaint investigation, and increased workloads, your team seems exhausted and disengaged. Staff meetings feel tense, and you've noticed more errors in documentation.",
        correctApproach: "Acknowledge the difficult period openly. Host a team appreciation event—even something simple like pizza and recognition. Give specific praise to those who stepped up. Address workload concerns with a concrete plan. Consider temporary incentives like bonus pay for extra shifts.",
        incorrectApproach: "Ignoring the morale issue and hoping it resolves itself, or focusing only on correcting the documentation errors without addressing the underlying exhaustion.",
        outcome: "The director held a 'Thank You Thursday' with catered lunch and individual recognition cards. She announced a $25 bonus for anyone who picked up extra shifts that month. Within two weeks, morale improved and errors decreased.",
        keyTakeaway: "Difficult periods require immediate acknowledgment and appreciation. Ignoring low morale leads to turnover.",
        quizOptions: {
          correct: "Acknowledge the challenges, host an appreciation event, and address workload concerns",
          incorrect: "Schedule additional training to address the documentation errors",
          correctHint: "Recognition during hard times builds loyalty",
          incorrectHint: "Training alone ignores the root cause of burnout"
        }
      },
      {
        id: "se-3",
        title: "Creating Career Advancement Opportunities",
        situation: "You notice that most of your DSPs leave after 2-3 years, often citing lack of advancement. You're a small agency with few supervisory positions. How do you create career paths?",
        correctApproach: "Create non-supervisory advancement tracks: Lead DSP, Trainer, Mentor, Specialized Care Provider (behavioral, medical complexity), Quality Assurance Assistant. Each role has clear criteria, additional responsibilities, and increased pay. Document the career ladder and share it during hiring and performance reviews.",
        incorrectApproach: "Telling employees there's no room for advancement because you're a small agency, or creating meaningless title changes without real responsibility or pay increases.",
        outcome: "The agency created three advancement levels: DSP I (entry), DSP II (after certification milestones), and DSP III (specialized or training duties). Each level had defined criteria and pay increases. Turnover dropped 40% within a year.",
        keyTakeaway: "Career paths don't require supervisory positions. Create meaningful progression through specialization, training roles, and skill development.",
        quizOptions: {
          correct: "Create non-supervisory advancement tracks with clear criteria and meaningful pay increases",
          incorrect: "Explain that small agencies can't offer advancement like larger organizations",
          correctHint: "Advancement comes from responsibility, not just titles",
          incorrectHint: "Size doesn't prevent creative career pathing"
        }
      },
      {
        id: "se-4",
        title: "Recognition Program Design",
        situation: "You want to implement a staff recognition program but aren't sure what would be meaningful. Some employees seem motivated by public praise, others by tangible rewards, and some just want to be left alone to do their work.",
        correctApproach: "Create a multi-faceted recognition program: monthly verbal recognition in team meetings, quarterly awards with small gifts ($25-50), annual 'Excellence Awards' with meaningful prizes, and private thank-you notes for those who prefer low-key appreciation. Ask employees directly how they like to be recognized.",
        incorrectApproach: "Implementing a one-size-fits-all program like monthly 'Employee of the Month' that embarrasses introverts or creates competition, or recognition that feels forced or inauthentic.",
        outcome: "After surveying staff, the agency created 'Recognition Bingo'—staff could earn squares for various achievements and choose their own reward type. Some chose public recognition, others gift cards, others extra PTO hours. Engagement scores increased significantly.",
        keyTakeaway: "Effective recognition matches the recipient's preferences. What motivates one person may embarrass another. Offer choices.",
        quizOptions: {
          correct: "Create a multi-faceted program with choices and ask employees how they prefer to be recognized",
          incorrect: "Launch a monthly Employee of the Month program with public announcement",
          correctHint: "Recognition should match individual preferences",
          incorrectHint: "One-size-fits-all programs miss individual motivations"
        }
      },
      {
        id: "se-5",
        title: "Exit Interview Reveals Systemic Issues",
        situation: "During exit interviews, the last three departing DSPs all mentioned the same issue: a supervisor who micromanages, criticizes publicly, and never says 'thank you.' You've received similar feedback before but the supervisor meets all their metrics.",
        correctApproach: "Take the pattern seriously—three similar reports indicate a systemic problem. Meet with the supervisor privately to share the feedback (without naming sources). Provide coaching on recognition and leadership style. Monitor for improvement through staff surveys and follow-up. Address that meeting metrics isn't enough if it causes turnover.",
        incorrectApproach: "Dismissing the feedback because the supervisor 'gets results,' or defending the supervisor because departing employees 'just couldn't handle feedback.'",
        outcome: "The director required the supervisor to attend leadership coaching focused on recognition and communication. After 90 days, staff survey scores improved. The supervisor learned that appreciation and results aren't mutually exclusive.",
        keyTakeaway: "Supervisor behavior directly impacts retention. Meeting metrics while driving away staff is a net loss for the agency.",
        quizOptions: {
          correct: "Take the pattern seriously, provide coaching to the supervisor, and monitor for improvement",
          incorrect: "Keep the supervisor since they meet their metrics and performance standards",
          correctHint: "High turnover costs more than any metric gain",
          incorrectHint: "Results without retention is ultimately costly"
        }
      }
    ],
    bestPractices: [
      "Recognize staff publicly and privately—both are important for different people",
      "Create clear career advancement criteria and share them with all employees",
      "Conduct 'stay interviews' with high performers to understand what keeps them engaged",
      "Offer professional development opportunities: certifications, conferences, training",
      "Celebrate work anniversaries, certifications earned, and personal milestones",
      "Survey staff engagement annually and act on the feedback",
      "Train supervisors on recognition and appreciation as core leadership skills",
      "Exit interviews should be conducted by someone other than the direct supervisor",
      "Competitive pay matters—benchmark against market rates regularly",
      "Consider creative benefits: flexible scheduling, PTO donations, wellness programs"
    ],
    pitfalls: [
      {
        title: "Recognition Inconsistency",
        description: "Recognizing some employees frequently while overlooking others, creating perceptions of favoritism.",
        prevention: "Track recognition to ensure all employees receive acknowledgment. Rotate 'spotlight' opportunities. Ask supervisors to recognize at least one team member weekly."
      },
      {
        title: "Empty Career Promises",
        description: "Discussing advancement opportunities that never materialize, eroding trust and increasing turnover.",
        prevention: "Only promise what you can deliver. Create documented career ladders with specific criteria. When advancement isn't possible, be honest about timeline and alternatives."
      },
      {
        title: "Ignoring Exit Interview Patterns",
        description: "Conducting exit interviews but not analyzing or acting on recurring themes.",
        prevention: "Review exit interview data quarterly. Look for patterns. When multiple employees cite the same issue, treat it as systemic and address it directly."
      },
      {
        title: "Supervisor Blind Spots",
        description: "Not training supervisors on engagement and recognition, leading to inconsistent employee experiences.",
        prevention: "Include engagement skills in supervisor training and evaluations. Hold supervisors accountable for their team's retention and satisfaction scores."
      },
      {
        title: "One-Size-Fits-All Recognition",
        description: "Assuming all employees want the same type of recognition (public praise, gifts, etc.).",
        prevention: "Ask employees directly how they prefer to be recognized. Offer multiple recognition formats. Respect that some prefer private acknowledgment."
      },
      {
        title: "Neglecting Work-Life Balance",
        description: "Expecting caregivers to always be available, leading to burnout in an already demanding field.",
        prevention: "Honor scheduled time off. Limit last-minute schedule changes. Recognize that DSPs need recovery time. Model healthy boundaries from leadership."
      }
    ],
    requiredForms: ["Stay Interview Guide", "Career Development Plan", "Recognition Nomination Form", "Staff Engagement Survey", "Exit Interview Form"],
    ttsScript: "Staff engagement and retention are critical for agency success. In the DD field, turnover is expensive and disruptive to the individuals you serve. Focus on five key areas: First, recognition—acknowledge effort consistently through both public praise and private thank-yous. Second, career paths—show employees their future with your agency through clear advancement criteria. Third, professional development—invest in certifications and training. Fourth, competitive compensation—benchmark regularly against market rates. Fifth, work-life balance—prevent burnout by respecting time off. Remember that supervisor behavior directly impacts retention. Train your leaders on appreciation as a core skill. Conduct stay interviews with high performers and act on exit interview patterns. Engaged employees provide better care and stay longer."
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

export interface QuickReferenceItem {
  text: string;
  reference?: string;
  referenceUrl?: string;
}

export const HR_QUICK_REFERENCE: Array<{ title: string; items: (string | QuickReferenceItem)[]; note?: string; references?: { label: string; url: string }[]; collapsible?: boolean }> = [
  {
    title: "Step 1: Background Checks Timeline",
    items: [
      { text: "Before hire: BCI/FBI fingerprint submission", reference: "OAC 5123-2-02", referenceUrl: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-02" },
      { text: "Within 30 days: Rapback enrollment", reference: "Ohio AG Rapback", referenceUrl: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck/Retained-Applicant-Fingerprint-Database-(Rapback)" },
      { text: "Ongoing: Monitor for Rapback alerts", reference: "BCI Portal", referenceUrl: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck" },
      { text: "Per policy: Renewal background checks", reference: "OAC 5123-2-02", referenceUrl: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-02" }
    ]
  },
  {
    title: "Step 2: New Hire Checklist",
    items: [
      "Offer letter signed & returned",
      { text: "Background check cleared (BCI/FBI)", reference: "WebCheck", referenceUrl: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck" },
      { text: "I-9 completed within 3 business days", reference: "USCIS I-9", referenceUrl: "https://www.uscis.gov/i-9" },
      { text: "W-4 and state tax forms completed", reference: "IRS W-4", referenceUrl: "https://www.irs.gov/forms-pubs/about-form-w-4" },
      "Direct deposit authorization",
      "Emergency contact information",
      { text: "Orientation training scheduled", reference: "DODD DSP", referenceUrl: "https://dodd.ohio.gov/forms-and-rules/training" }
    ]
  },
  {
    title: "Step 3: Investigation Timeline",
    items: [
      "Day 1: Receive complaint, secure evidence, separate parties if needed",
      "Day 2-5: Interview complainant, respondent, and witnesses",
      "Day 6-8: Review documentation, assess credibility, reach conclusions",
      { text: "Day 9-10: Document findings, determine action, communicate results", reference: "OAC 5123-17-02", referenceUrl: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02" }
    ]
  },
  {
    title: "Step 4: Progressive Discipline Steps",
    items: [
      "Step 1: Verbal Coaching (documented)",
      "Step 2: Memo of Expectations (MOE)",
      "Step 3: Written warning",
      "Step 4: Final written warning / PIP",
      "Step 5: Termination"
    ],
    note: "Verbal Coaching and MOE do NOT go into the employee's personnel file. Only Written Warning, Final Warning, and Termination documentation are placed in the permanent file. Written and Final Warnings are active for 12 months—they remain in the file but cannot be used against an employee for promotions, transfers, or pay increases after that period. Exception: Serious offenses (violence, harassment, etc.) remain active for the duration of employment.",
    references: [
      { label: "EEOC – Discipline & Discharge", url: "https://www.eeoc.gov/employers/small-business/3-discipline-and-discharge" },
      { label: "Ohio Civil Rights Commission", url: "https://crc.ohio.gov/" },
      { label: "DOL – Discrimination Topics", url: "https://www.dol.gov/general/topic/discrimination" }
    ]
  },
  {
    title: "Step 5: Exit Interview Essentials",
    items: [
      "Conduct interview during notice period",
      "Ask about reasons for leaving",
      "Collect feedback on supervision",
      "Document improvement suggestions",
      "Review final pay & benefits",
      "Collect company property & keys"
    ],
    references: [
      { label: "Ohio Final Paycheck Law (ORC 4113.15)", url: "https://codes.ohio.gov/ohio-revised-code/section-4113.15" },
      { label: "DOL – State Payday Requirements", url: "https://www.dol.gov/agencies/whd/state/payday" },
      { label: "SHRM – Exit Interview Toolkit", url: "https://www.shrm.org/topics-tools/tools/toolkits/conducting-exit-interviews" }
    ]
  },
  {
    title: "Step 6: Record Retention Requirements",
    items: [
      "Personnel Files: 7 years after separation",
      "Background Checks: 7 years (store separately)",
      "Investigation Files: 7 years (confidential storage)",
      "Tax/Payroll: 7-10 years minimum",
      "Individual Records: 7 years after discharge",
      "Training Records: Duration of employment + 5 years",
      "I-9 Forms: 3 years after hire OR 1 year after termination"
    ],
    note: "These are minimum requirements. When in doubt, retain longer. Consult your attorney for specific situations. Electronic records require the same retention periods as paper records.",
    references: [
      { label: "OAC 5123-2-08 (Provider Requirements)", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08" },
      { label: "OAC 5123-2-02 (Background Checks)", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-02" },
      { label: "OAC 5123-17-02 (MUI Investigations)", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02" },
      { label: "26 CFR §31.6001-1 (Tax/Payroll)", url: "https://www.ecfr.gov/current/title-26/chapter-I/subchapter-C/part-31/subpart-G/section-31.6001-1" },
      { label: "8 CFR §274a.2 (I-9 Forms)", url: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-274a/subpart-A/section-274a.2" }
    ]
  }
];

// HR Forms and Templates
export interface HRFormTemplate {
  id: string;
  category: "hiring" | "performance" | "policy";
  title: string;
  description: string;
  formTemplate: string;
  instructions: string[];
  tips: string[];
}

export const HR_FORM_TEMPLATES: HRFormTemplate[] = [
  // ===== HIRING & ONBOARDING FORMS =====
  {
    id: "form-job-application",
    category: "hiring",
    title: "Employment Application Form",
    description: "Comprehensive application form for DSP and support staff positions, compliant with Ohio employment law.",
    formTemplate: `[AGENCY NAME]
EMPLOYMENT APPLICATION

Equal Opportunity Employer - We consider applicants for all positions without regard to race, color, religion, sex, national origin, age, disability, veteran status, or any other legally protected status.

═══════════════════════════════════════════════════════════════════
SECTION 1: PERSONAL INFORMATION
═══════════════════════════════════════════════════════════════════

Full Legal Name: _________________________________________________
                 Last                First              Middle

Other Names Used (for background check purposes): _________________

Address: ________________________________________________________
         Street                    City         State      ZIP

Phone: (Primary) ___________________ (Alternate) _________________

Email Address: __________________________________________________

Are you legally authorized to work in the United States?  □ Yes  □ No
(If hired, you will be required to provide documentation of work authorization)

Are you at least 18 years of age?  □ Yes  □ No

Position(s) Applied For: ________________________________________

Date Available to Start: ________________________________________

Desired Pay Rate: $____________  □ Hourly  □ Annual

Employment Type Desired:  □ Full-time  □ Part-time  □ Either

Shift Availability (check all that apply):
□ Day Shift    □ Evening Shift    □ Overnight    □ Weekends    □ Holidays

How did you hear about this position?
□ Indeed  □ Agency Website  □ Employee Referral  □ Job Fair  □ Other: ______

═══════════════════════════════════════════════════════════════════
SECTION 2: EDUCATION
═══════════════════════════════════════════════════════════════════

High School: ____________________________________________________
            Name                    City/State         □ Diploma  □ GED

College/University: _____________________________________________
                    Name          City/State    Degree    Major

Vocational/Technical Training: __________________________________
                               Name          Certificate/License

Current Certifications (check all that apply):
□ CPR/First Aid (Exp: ______)    □ Medication Administration (Exp: ______)
□ DODD DSP Certificate           □ CNA (Exp: ______)
□ Other: ________________________

═══════════════════════════════════════════════════════════════════
SECTION 3: EMPLOYMENT HISTORY
═══════════════════════════════════════════════════════════════════
(List most recent employer first. Include all employment for past 7 years)

EMPLOYER 1 (Most Recent):
Company Name: __________________________________________________
Address: ______________________________________________________
Phone: ____________________  Supervisor Name: ___________________
Job Title: ____________________________________________________
Dates Employed: From ____/____/____ To ____/____/____
Starting Pay: $_______ Ending Pay: $_______
Duties: _______________________________________________________
_____________________________________________________________
Reason for Leaving: ___________________________________________
May we contact this employer?  □ Yes  □ No

EMPLOYER 2:
Company Name: __________________________________________________
Address: ______________________________________________________
Phone: ____________________  Supervisor Name: ___________________
Job Title: ____________________________________________________
Dates Employed: From ____/____/____ To ____/____/____
Starting Pay: $_______ Ending Pay: $_______
Duties: _______________________________________________________
_____________________________________________________________
Reason for Leaving: ___________________________________________
May we contact this employer?  □ Yes  □ No

EMPLOYER 3:
Company Name: __________________________________________________
Address: ______________________________________________________
Phone: ____________________  Supervisor Name: ___________________
Job Title: ____________________________________________________
Dates Employed: From ____/____/____ To ____/____/____
Starting Pay: $_______ Ending Pay: $_______
Duties: _______________________________________________________
Reason for Leaving: ___________________________________________
May we contact this employer?  □ Yes  □ No

═══════════════════════════════════════════════════════════════════
SECTION 4: PROFESSIONAL REFERENCES
═══════════════════════════════════════════════════════════════════
(List three professional references - not relatives)

1. Name: _________________________ Relationship: ________________
   Phone: ________________________ Email: ______________________

2. Name: _________________________ Relationship: ________________
   Phone: ________________________ Email: ______________________

3. Name: _________________________ Relationship: ________________
   Phone: ________________________ Email: ______________________

═══════════════════════════════════════════════════════════════════
SECTION 5: BACKGROUND INFORMATION
═══════════════════════════════════════════════════════════════════

Have you ever been employed by [Agency Name] before?  □ Yes  □ No
If yes, when? ______________ Position: _________________________

Do you have any relatives currently employed by [Agency Name]?  □ Yes  □ No
If yes, name and relationship: ________________________________

Have you ever been convicted of a felony?  □ Yes  □ No
(A conviction will not necessarily disqualify you from employment)
If yes, please explain: _______________________________________

Do you have a valid driver's license?  □ Yes  □ No
License Number: _________________ State: ____ Exp: ____________
(Required only if driving is part of job duties)

═══════════════════════════════════════════════════════════════════
SECTION 6: APPLICANT CERTIFICATION
═══════════════════════════════════════════════════════════════════

I certify that the information provided in this application is true and complete to the best of my knowledge. I understand that falsification, misrepresentation, or omission of information may result in disqualification from consideration or termination of employment.

I authorize [Agency Name] to verify all information provided and to contact the employers and references listed. I release all parties from liability for providing information.

I understand that employment with [Agency Name] is at-will and may be terminated by either party at any time with or without cause or notice.

I understand that this application does not constitute an offer of employment and that if hired, I will be required to complete BCI/FBI background checks, drug screening, and other pre-employment requirements.

Signature: ______________________________ Date: ________________

Print Name: _____________________________`,
    instructions: [
      "Provide this form to all applicants at the start of the hiring process",
      "Ensure applicants complete all sections - follow up on incomplete applications",
      "Review for any obvious disqualifiers before scheduling interviews",
      "Retain applications for 2 years per EEOC guidelines",
      "Store applications in secure location - they contain sensitive information"
    ],
    tips: [
      "Use the same application for all positions to ensure consistency",
      "Don't ask about age, marital status, children, or health conditions",
      "The felony question should not appear on initial application in 'ban the box' jurisdictions",
      "Include your EEO statement prominently"
    ]
  },
  {
    id: "form-interview-evaluation",
    category: "hiring",
    title: "Interview Evaluation Scorecard",
    description: "Structured evaluation form for consistent, fair candidate assessment aligned with job requirements.",
    formTemplate: `[AGENCY NAME]
INTERVIEW EVALUATION SCORECARD

═══════════════════════════════════════════════════════════════════
CANDIDATE INFORMATION
═══════════════════════════════════════════════════════════════════

Candidate Name: ________________________________________________
Position Applied For: __________________________________________
Interview Date: ______________________ Time: ____________________
Interviewer(s): ________________________________________________

═══════════════════════════════════════════════════════════════════
RATING SCALE
═══════════════════════════════════════════════════════════════════

1 = Does Not Meet Requirements - No evidence of competency
2 = Partially Meets Requirements - Some evidence, significant gaps
3 = Meets Requirements - Solid evidence of competency
4 = Exceeds Requirements - Strong evidence with concrete examples
5 = Exceptional - Outstanding evidence, would elevate team

═══════════════════════════════════════════════════════════════════
COMPETENCY ASSESSMENT
═══════════════════════════════════════════════════════════════════

PERSON-CENTERED APPROACH                                    SCORE: [ ]
Question: "Tell me about a time you had to adapt your approach to meet 
someone's individual needs or preferences."
Notes: _________________________________________________________
_______________________________________________________________

BEHAVIORAL SUPPORT                                          SCORE: [ ]
Question: "Describe a specific situation where you de-escalated a 
challenging behavior. What did you do and what was the outcome?"
Notes: _________________________________________________________
_______________________________________________________________

COMMUNICATION SKILLS                                        SCORE: [ ]
Question: "Give an example of how you've communicated effectively with 
someone who communicates differently than you do."
Notes: _________________________________________________________
_______________________________________________________________

RELIABILITY & DEPENDABILITY                                 SCORE: [ ]
Question: "Tell me about your attendance history. How do you handle it 
when you have a conflict with your work schedule?"
Notes: _________________________________________________________
_______________________________________________________________

TEAMWORK                                                    SCORE: [ ]
Question: "Describe a time you had to work closely with someone you 
didn't agree with. How did you handle it?"
Notes: _________________________________________________________
_______________________________________________________________

ETHICS & BOUNDARIES                                         SCORE: [ ]
Question: "What would you do if you witnessed a coworker doing something 
that made you uncomfortable with how they treated an individual?"
Notes: _________________________________________________________
_______________________________________________________________

PROBLEM SOLVING                                             SCORE: [ ]
Question: "Tell me about a time when something didn't go as planned 
during your shift. How did you handle it?"
Notes: _________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
ADDITIONAL OBSERVATIONS
═══════════════════════════════════════════════════════════════════

Professionalism/Presentation: __________________________________
_______________________________________________________________

Questions Candidate Asked (quality/thoughtfulness): _____________
_______________________________________________________________

Red Flags or Concerns: ________________________________________
_______________________________________________________________

Strengths: ____________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SCORING SUMMARY
═══════════════════════════════════════════════════════════════════

Person-Centered Approach:    [ ] / 5
Behavioral Support:          [ ] / 5
Communication Skills:        [ ] / 5
Reliability & Dependability: [ ] / 5
Teamwork:                    [ ] / 5
Ethics & Boundaries:         [ ] / 5
Problem Solving:             [ ] / 5
─────────────────────────────────
TOTAL SCORE:                 [ ] / 35

═══════════════════════════════════════════════════════════════════
RECOMMENDATION
═══════════════════════════════════════════════════════════════════

□ STRONGLY RECOMMEND - Hire immediately if background clears
□ RECOMMEND - Good candidate, proceed to next steps
□ RECOMMEND WITH RESERVATIONS - May hire if stronger candidates unavailable
□ DO NOT RECOMMEND - Does not meet requirements

Justification for Recommendation:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

Interviewer Signature: _________________________ Date: __________

Second Interviewer (if applicable): _____________ Date: __________`,
    instructions: [
      "Use the same questions and scorecard for all candidates for the same position",
      "Complete scoring immediately after each interview while details are fresh",
      "Score each competency independently - don't let one area influence others",
      "Use behavioral questions (past behavior predicts future behavior)",
      "Have at least two interviewers when possible to reduce bias"
    ],
    tips: [
      "Minimum recommended score: 21/35 (average of 3 per category)",
      "Red flags to watch: vague answers, blaming others, inability to give specific examples",
      "The candidate's questions reveal their priorities and preparation",
      "Don't let 'halo effect' from one strong answer inflate other scores"
    ]
  },
  {
    id: "form-new-hire-checklist",
    category: "hiring",
    title: "New Employee Onboarding Checklist",
    description: "Comprehensive checklist ensuring all pre-employment requirements and first-week activities are completed.",
    formTemplate: `[AGENCY NAME]
NEW EMPLOYEE ONBOARDING CHECKLIST

═══════════════════════════════════════════════════════════════════
EMPLOYEE INFORMATION
═══════════════════════════════════════════════════════════════════

Employee Name: _________________________________________________
Position: ____________________ Department: ______________________
Start Date: ___________________ Supervisor: _____________________
HR Representative: _____________________________________________

═══════════════════════════════════════════════════════════════════
PRE-EMPLOYMENT REQUIREMENTS (Complete Before Start Date)
═══════════════════════════════════════════════════════════════════

□ Conditional offer letter signed                    Date: ________
□ BCI fingerprint submission completed              Date: ________
□ FBI fingerprint submission completed              Date: ________
□ Background check results received - CLEARED       Date: ________
□ ARCS Registry check completed - CLEARED          Date: ________
□ Rapback enrollment initiated                     Date: ________
□ Drug screen completed - PASSED                   Date: ________
□ Professional references verified (minimum 2)     Date: ________
□ Education/certifications verified                Date: ________
□ Driver's license/insurance verified (if applicable) Date: ______

═══════════════════════════════════════════════════════════════════
DAY ONE PAPERWORK
═══════════════════════════════════════════════════════════════════

□ I-9 Employment Eligibility Verification          Date: ________
  - Section 1 completed by employee
  - Section 2 completed by employer (within 3 business days)
  - Acceptable documents reviewed and copied

□ W-4 Federal Tax Withholding                      Date: ________
□ Ohio IT-4 State Tax Withholding                  Date: ________
□ Direct Deposit Authorization                     Date: ________
□ Emergency Contact Form                           Date: ________
□ Employee Handbook Acknowledgment                 Date: ________
□ Confidentiality Agreement                        Date: ________
□ Code of Conduct Acknowledgment                   Date: ________
□ Technology/Social Media Policy Acknowledgment    Date: ________
□ Drug-Free Workplace Policy Acknowledgment        Date: ________
□ Benefits Enrollment Forms (if eligible)          Date: ________

═══════════════════════════════════════════════════════════════════
FIRST WEEK TRAINING (Must Complete Before Working Alone)
═══════════════════════════════════════════════════════════════════

REQUIRED DODD TRAINING:
□ First Aid/CPR (if not current)                   Date: ________
□ Rights of Individuals Served                     Date: ________
□ Abuse, Neglect, Exploitation Recognition & Reporting Date: _____
□ MUI Reporting Requirements                       Date: ________
□ Person-Centered Thinking Overview                Date: ________
□ Medication Administration (if applicable)        Date: ________
□ Individual-Specific Training for assigned individuals Date: _____

AGENCY ORIENTATION:
□ Mission, Vision, Values Overview                 Date: ________
□ Organizational Structure & Key Contacts          Date: ________
□ Timekeeping System & Payroll Procedures          Date: ________
□ Documentation Requirements & EVV                 Date: ________
□ Emergency Procedures & Safety Protocols          Date: ________
□ HIPAA & Confidentiality Training                 Date: ________
□ Workplace Harassment Prevention                  Date: ________
□ Tour of Facility/Program Locations               Date: ________

═══════════════════════════════════════════════════════════════════
EQUIPMENT & ACCESS
═══════════════════════════════════════════════════════════════════

□ Photo ID/Badge issued                            ID#: __________
□ Keys issued (list): _____________________________
□ Email account created                            Date: ________
□ Time clock/EVV system access                     Date: ________
□ Electronic health record access                  Date: ________
□ Agency cell phone (if applicable)                #: ____________
□ Uniform/name badge provided                      Date: ________

═══════════════════════════════════════════════════════════════════
30/60/90 DAY CHECK-INS
═══════════════════════════════════════════════════════════════════

30-DAY CHECK-IN:                                   Date: ________
□ All required training completed?
□ Performance concerns identified?
□ Employee questions/concerns addressed?
Supervisor Notes: ______________________________________________
_______________________________________________________________

60-DAY CHECK-IN:                                   Date: ________
□ Working independently as expected?
□ Documentation quality acceptable?
□ Attendance/reliability satisfactory?
Supervisor Notes: ______________________________________________
_______________________________________________________________

90-DAY REVIEW (End of Probation):                  Date: ________
□ Performance meets expectations?
□ RECOMMENDATION: □ Continue Employment  □ Extend Probation  □ Terminate
Supervisor Notes: ______________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SIGNATURES
═══════════════════════════════════════════════════════════════════

I confirm that all items checked above have been completed.

Employee Signature: __________________________ Date: _____________

Supervisor Signature: ________________________ Date: _____________

HR Signature: _______________________________ Date: _____________`,
    instructions: [
      "Begin checklist as soon as job offer is accepted",
      "Do NOT allow unsupervised contact with individuals until all background checks clear",
      "I-9 must be completed on first day of work - Section 2 within 3 business days",
      "Schedule 30/60/90 day check-ins in advance",
      "Retain completed checklist in personnel file"
    ],
    tips: [
      "Use non-contact orientation activities while waiting for background clearance",
      "Have a backup plan if background results are delayed",
      "Document any training exemptions (e.g., current certifications from prior employer)",
      "First impressions matter - make Day 1 welcoming and organized"
    ]
  },
  {
    id: "form-reference-check",
    category: "hiring",
    title: "Reference Check Form",
    description: "Structured reference check questions for verifying candidate qualifications and work history.",
    formTemplate: `[AGENCY NAME]
PROFESSIONAL REFERENCE CHECK FORM

═══════════════════════════════════════════════════════════════════
CANDIDATE INFORMATION
═══════════════════════════════════════════════════════════════════

Candidate Name: ________________________________________________
Position Applied For: __________________________________________
Reference Check Conducted By: __________________________________
Date: _________________ Time: ____________

═══════════════════════════════════════════════════════════════════
REFERENCE INFORMATION
═══════════════════════════════════════════════════════════════════

Reference Name: ________________________________________________
Title/Position: ________________________________________________
Organization: _________________________________________________
Phone: _________________________ Email: ________________________
Relationship to Candidate: ____________________________________
How long have you known the candidate? _________________________

═══════════════════════════════════════════════════════════════════
VERIFICATION QUESTIONS
═══════════════════════════════════════════════════════════════════

1. Can you confirm the candidate worked at [Organization] from 
   [dates] in the position of [title]?
   □ Yes, confirmed  □ No, dates differ: ________________________
   □ Unable to verify

2. What were the candidate's primary responsibilities?
   _______________________________________________________________
   _______________________________________________________________

3. How would you describe the quality of their work?
   □ Excellent  □ Good  □ Satisfactory  □ Below expectations
   Comments: ____________________________________________________

4. How would you describe their reliability and attendance?
   □ Excellent  □ Good  □ Satisfactory  □ Below expectations
   Comments: ____________________________________________________

5. How did they handle stressful situations or challenging behaviors?
   _______________________________________________________________
   _______________________________________________________________

6. How did they interact with the individuals/clients they served?
   _______________________________________________________________
   _______________________________________________________________

7. How did they work as part of a team?
   _______________________________________________________________
   _______________________________________________________________

8. What would you say are their greatest strengths?
   _______________________________________________________________
   _______________________________________________________________

9. What areas could they improve in?
   _______________________________________________________________
   _______________________________________________________________

10. What was their reason for leaving?
    □ Voluntary resignation  □ End of assignment  □ Terminated
    □ Laid off  □ Other: _______________________________________

11. Would you rehire this person?
    □ Yes, without hesitation  □ Yes, with reservations  
    □ No  □ Not eligible per policy
    If no or with reservations, please explain: _________________
    _______________________________________________________________

12. Is there anything else you think we should know about this 
    candidate's suitability for a position supporting individuals 
    with developmental disabilities?
    _______________________________________________________________
    _______________________________________________________________

═══════════════════════════════════════════════════════════════════
OVERALL ASSESSMENT
═══════════════════════════════════════════════════════════════════

Reference Check Result:
□ Positive - Proceed with hiring process
□ Mixed - Discuss with hiring manager before proceeding
□ Negative - Do not proceed with hire
□ Unable to complete - Reference declined to provide information

Notes/Concerns: ________________________________________________
_______________________________________________________________
_______________________________________________________________

Signature: ____________________________ Date: __________________`,
    instructions: [
      "Complete at least 2 professional references before extending final offer",
      "Call references directly - don't just accept written letters",
      "Ask the same questions of all references for fair comparison",
      "Document if reference declines to answer specific questions",
      "Note any hesitations or tone changes during conversation"
    ],
    tips: [
      "'Would you rehire?' is often the most revealing question",
      "Ask follow-up questions when answers are vague",
      "Pay attention to what's NOT said as much as what is",
      "If you can't reach listed references, ask candidate for alternatives",
      "Personal references (friends, family) are less valuable than professional ones"
    ]
  },

  // ===== PERFORMANCE MANAGEMENT FORMS =====
  {
    id: "form-performance-review",
    category: "performance",
    title: "Annual Performance Evaluation",
    description: "Comprehensive annual review form covering job performance, competencies, and professional development.",
    formTemplate: `[AGENCY NAME]
ANNUAL PERFORMANCE EVALUATION

═══════════════════════════════════════════════════════════════════
EMPLOYEE INFORMATION
═══════════════════════════════════════════════════════════════════

Employee Name: _________________________________________________
Job Title: _____________________________________________________
Department/Program: ____________________________________________
Supervisor: ____________________________________________________
Review Period: From _________________ To _______________________
Date of Review: ________________________________________________
□ Annual Review  □ Probationary Review  □ Other: _______________

═══════════════════════════════════════════════════════════════════
RATING SCALE
═══════════════════════════════════════════════════════════════════

5 = EXCEPTIONAL - Consistently exceeds expectations; role model for others
4 = EXCEEDS EXPECTATIONS - Frequently exceeds requirements
3 = MEETS EXPECTATIONS - Consistently meets job requirements
2 = NEEDS IMPROVEMENT - Occasionally falls short of requirements
1 = UNSATISFACTORY - Consistently fails to meet requirements

═══════════════════════════════════════════════════════════════════
SECTION 1: JOB PERFORMANCE COMPETENCIES
═══════════════════════════════════════════════════════════════════

QUALITY OF WORK                                             [ ]/5
Accuracy, thoroughness, and attention to detail
Comments: ______________________________________________________
_______________________________________________________________

PRODUCTIVITY                                                [ ]/5
Volume of work completed; efficient use of time
Comments: ______________________________________________________
_______________________________________________________________

JOB KNOWLEDGE                                              [ ]/5
Understanding of job duties, procedures, and regulations
Comments: ______________________________________________________
_______________________________________________________________

RELIABILITY                                                 [ ]/5
Attendance, punctuality, and dependability
Absences this period: ______ Late arrivals: ______
Comments: ______________________________________________________
_______________________________________________________________

DOCUMENTATION                                               [ ]/5
Timeliness, accuracy, and completeness of required documentation
Comments: ______________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 2: INTERPERSONAL COMPETENCIES
═══════════════════════════════════════════════════════════════════

PERSON-CENTERED SUPPORT                                     [ ]/5
Respects individual preferences, promotes choice and dignity
Comments: ______________________________________________________
_______________________________________________________________

COMMUNICATION                                               [ ]/5
Clear verbal/written communication; appropriate with individuals, 
families, and team members
Comments: ______________________________________________________
_______________________________________________________________

TEAMWORK                                                    [ ]/5
Collaboration with coworkers; supports team goals
Comments: ______________________________________________________
_______________________________________________________________

PROFESSIONALISM                                             [ ]/5
Maintains appropriate boundaries; represents agency positively
Comments: ______________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 3: COMPLIANCE & SAFETY
═══════════════════════════════════════════════════════════════════

POLICY COMPLIANCE                                           [ ]/5
Follows agency policies, procedures, and DODD regulations
Comments: ______________________________________________________
_______________________________________________________________

SAFETY PRACTICES                                            [ ]/5
Maintains safe environment; follows emergency procedures
Comments: ______________________________________________________
_______________________________________________________________

TRAINING COMPLIANCE                                         [ ]/5
Completes required training on time; applies training to work
Current Training Status: □ All current  □ Overdue: ____________
Comments: ______________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 4: GOALS REVIEW
═══════════════════════════════════════════════════════════════════

PREVIOUS PERIOD GOALS:
Goal 1: ________________________________________________________
Result: □ Achieved  □ Partially achieved  □ Not achieved
Comments: ______________________________________________________

Goal 2: ________________________________________________________
Result: □ Achieved  □ Partially achieved  □ Not achieved
Comments: ______________________________________________________

Goal 3: ________________________________________________________
Result: □ Achieved  □ Partially achieved  □ Not achieved
Comments: ______________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 5: GOALS FOR NEXT PERIOD
═══════════════════════════════════════════════════════════════════

Goal 1: ________________________________________________________
Measurement: ___________________________________________________
Target Date: ___________________________________________________

Goal 2: ________________________________________________________
Measurement: ___________________________________________________
Target Date: ___________________________________________________

Goal 3: ________________________________________________________
Measurement: ___________________________________________________
Target Date: ___________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 6: PROFESSIONAL DEVELOPMENT
═══════════════════════════════════════════════════════════════════

Strengths to Leverage: _________________________________________
_______________________________________________________________

Areas for Development: _________________________________________
_______________________________________________________________

Training/Development Needs: ____________________________________
_______________________________________________________________

Career Interests: ______________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 7: OVERALL RATING & SUMMARY
═══════════════════════════════════════════════════════════════════

                                           TOTAL SCORE: [ ]/65

OVERALL PERFORMANCE RATING:
□ Exceptional (58-65)    □ Exceeds Expectations (49-57)
□ Meets Expectations (39-48)    □ Needs Improvement (26-38)
□ Unsatisfactory (13-25)

SUPERVISOR SUMMARY:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

EMPLOYEE COMMENTS (optional):
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SIGNATURES
═══════════════════════════════════════════════════════════════════

My signature indicates this evaluation has been discussed with me. 
It does not necessarily indicate agreement with the evaluation.

Employee Signature: _________________________ Date: _____________

Supervisor Signature: ________________________ Date: _____________

Manager/Director Review: _____________________ Date: _____________

Next Review Date: ______________________________________________`,
    instructions: [
      "Complete annually on or near employee's anniversary date",
      "Gather input throughout the year - don't rely only on recent memory",
      "Schedule 30-60 minutes for the review conversation",
      "Give employee a copy of the blank form a week in advance for self-assessment",
      "Focus on specific examples, not generalizations"
    ],
    tips: [
      "No surprises - major issues should have been addressed throughout the year",
      "Balance constructive feedback with recognition of strengths",
      "Make goals SMART: Specific, Measurable, Achievable, Relevant, Time-bound",
      "Document the conversation even if the employee refuses to sign",
      "Link performance to compensation decisions if applicable"
    ]
  },
  {
    id: "form-pip",
    category: "performance",
    title: "Performance Improvement Plan (PIP)",
    description: "Formal improvement plan for employees not meeting job requirements, with clear expectations and timelines.",
    formTemplate: `[AGENCY NAME]
PERFORMANCE IMPROVEMENT PLAN (PIP)

═══════════════════════════════════════════════════════════════════
EMPLOYEE INFORMATION
═══════════════════════════════════════════════════════════════════

Employee Name: _________________________________________________
Job Title: _____________________________________________________
Department/Program: ____________________________________________
Supervisor: ____________________________________________________
Date PIP Issued: _______________________________________________
PIP Duration: _____________ weeks (typically 30, 60, or 90 days)
PIP End Date: __________________________________________________

═══════════════════════════════════════════════════════════════════
PURPOSE OF THIS PLAN
═══════════════════════════════════════════════════════════════════

This Performance Improvement Plan is designed to address specific 
performance concerns and provide you with clear expectations, 
support, and a pathway to successful performance. This is an 
opportunity for improvement, not a predetermined outcome.

═══════════════════════════════════════════════════════════════════
SECTION 1: PERFORMANCE CONCERNS
═══════════════════════════════════════════════════════════════════

The following performance issues have been identified and must 
be addressed during this improvement period:

CONCERN #1: ____________________________________________________
Specific examples:
• Date: _______ Incident: _______________________________________
• Date: _______ Incident: _______________________________________
Impact on operations/individuals served: ________________________
_______________________________________________________________

CONCERN #2: ____________________________________________________
Specific examples:
• Date: _______ Incident: _______________________________________
• Date: _______ Incident: _______________________________________
Impact on operations/individuals served: ________________________
_______________________________________________________________

CONCERN #3: ____________________________________________________
Specific examples:
• Date: _______ Incident: _______________________________________
• Date: _______ Incident: _______________________________________
Impact on operations/individuals served: ________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 2: PERFORMANCE EXPECTATIONS
═══════════════════════════════════════════════════════════════════

To successfully complete this PIP, you must achieve the following:

EXPECTATION #1:
Goal: __________________________________________________________
Measurement: ___________________________________________________
Target: ________________________________________________________

EXPECTATION #2:
Goal: __________________________________________________________
Measurement: ___________________________________________________
Target: ________________________________________________________

EXPECTATION #3:
Goal: __________________________________________________________
Measurement: ___________________________________________________
Target: ________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 3: SUPPORT PROVIDED
═══════════════════════════════════════════════════════════════════

The agency will provide the following support to help you succeed:

□ Weekly check-in meetings with supervisor (Schedule: ___________)
□ Additional training: __________________________________________
□ Mentorship/coaching from: ____________________________________
□ Modified duties or schedule: _________________________________
□ Other support: _______________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 4: PROGRESS CHECK-INS
═══════════════════════════════════════════════════════════════════

CHECK-IN #1 - Date: ____________
Progress toward expectations: __________________________________
_______________________________________________________________
On track?  □ Yes  □ No - concerns: _____________________________
Employee Comments: _____________________________________________
Supervisor Signature: _________________ Employee Initials: _____

CHECK-IN #2 - Date: ____________
Progress toward expectations: __________________________________
_______________________________________________________________
On track?  □ Yes  □ No - concerns: _____________________________
Employee Comments: _____________________________________________
Supervisor Signature: _________________ Employee Initials: _____

CHECK-IN #3 - Date: ____________
Progress toward expectations: __________________________________
_______________________________________________________________
On track?  □ Yes  □ No - concerns: _____________________________
Employee Comments: _____________________________________________
Supervisor Signature: _________________ Employee Initials: _____

CHECK-IN #4 - Date: ____________ (Final)
Progress toward expectations: __________________________________
_______________________________________________________________
Supervisor Signature: _________________ Employee Initials: _____

═══════════════════════════════════════════════════════════════════
SECTION 5: CONSEQUENCES
═══════════════════════════════════════════════════════════════════

□ Successful completion of this PIP will result in continuation of 
  employment with expectations maintained going forward.

□ Failure to meet the expectations outlined in this PIP, or any 
  additional performance issues during this period, may result in 
  further disciplinary action up to and including termination.

═══════════════════════════════════════════════════════════════════
SECTION 6: PIP OUTCOME
═══════════════════════════════════════════════════════════════════

Date of Final Review: __________________________________________

□ PIP SUCCESSFULLY COMPLETED
  Employee has met all expectations. PIP is closed. Continued 
  satisfactory performance is expected.

□ PIP EXTENDED
  Additional time needed. New end date: _________________________
  Reason: ______________________________________________________

□ PIP NOT SUCCESSFULLY COMPLETED
  Employee has not met required expectations.
  Action taken: □ Termination  □ Demotion  □ Other: _____________

Final Comments: ________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
ACKNOWLEDGMENT
═══════════════════════════════════════════════════════════════════

My signature acknowledges that I have received and understand this
Performance Improvement Plan. I understand the expectations, the 
support available, and the consequences of not meeting expectations.

Employee Signature: _________________________ Date: _____________
□ Employee declined to sign. Witness: __________________________

Supervisor Signature: ________________________ Date: _____________

HR Signature: ________________________________ Date: _____________`,
    instructions: [
      "PIPs should only be issued after informal coaching has been attempted",
      "Be specific about performance gaps - vague PIPs are indefensible",
      "Set realistic, achievable expectations with clear measurements",
      "Hold regular check-ins - don't wait until the end to evaluate",
      "Document all check-ins and any new performance issues"
    ],
    tips: [
      "Typical PIP duration: 30 days for behavioral issues, 60-90 days for skill development",
      "Focus on 2-3 key issues maximum - too many goals set employees up to fail",
      "The goal is improvement, not documentation for termination",
      "Provide genuine support - training, coaching, resources",
      "Consult HR before issuing PIP to ensure consistency"
    ]
  },
  {
    id: "form-written-warning",
    category: "performance",
    title: "Written Warning Notice",
    description: "Formal documentation of policy violation or performance issue with expectations for improvement.",
    formTemplate: `[AGENCY NAME]
WRITTEN WARNING NOTICE

═══════════════════════════════════════════════════════════════════
EMPLOYEE INFORMATION
═══════════════════════════════════════════════════════════════════

Employee Name: _________________________________________________
Job Title: _____________________________________________________
Department/Program: ____________________________________________
Supervisor: ____________________________________________________
Date of Warning: _______________________________________________
Type: □ First Written Warning  □ Final Written Warning

═══════════════════════════════════════════════════════════════════
REASON FOR WARNING
═══════════════════════════════════════════════════════════════════

Category of Concern:
□ Attendance/Punctuality     □ Job Performance
□ Policy Violation           □ Conduct/Behavior
□ Safety Violation           □ Documentation
□ Other: ______________________________________________________

SPECIFIC INCIDENT(S):
Date: ________________
Description: ___________________________________________________
_______________________________________________________________
_______________________________________________________________

Additional incidents (if applicable):
Date: ________________
Description: ___________________________________________________
_______________________________________________________________

Policy/Procedure Violated: _____________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
PRIOR DISCUSSIONS/WARNINGS
═══════════════════════════════════════════════════════════════════

□ Memo of Expectations (MOE) on _________________ regarding ________________
□ Written warning on _________________ regarding ________________
□ Other prior action: __________________________________________

═══════════════════════════════════════════════════════════════════
EMPLOYEE'S EXPLANATION
═══════════════════════════════════════════════════════════════════

Employee was given opportunity to respond. Employee stated:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

□ Employee declined to provide explanation

═══════════════════════════════════════════════════════════════════
EXPECTATIONS FOR IMPROVEMENT
═══════════════════════════════════════════════════════════════════

The following improvement is required:
1. ____________________________________________________________
2. ____________________________________________________________
3. ____________________________________________________________

Timeframe for improvement: _____________________________________

═══════════════════════════════════════════════════════════════════
CONSEQUENCES
═══════════════════════════════════════════════════════════════════

Failure to meet the above expectations, or further violations of 
agency policy, may result in additional disciplinary action up to 
and including termination of employment.

□ This is a FINAL WARNING. Any further issues of this nature 
  will result in termination.

═══════════════════════════════════════════════════════════════════
ACKNOWLEDGMENT
═══════════════════════════════════════════════════════════════════

My signature acknowledges receipt of this warning and that it has 
been discussed with me. My signature does not necessarily indicate 
agreement with the contents of this warning.

Employee Signature: _________________________ Date: _____________
□ Employee refused to sign. Witness: ___________________________

Supervisor Signature: ________________________ Date: _____________

cc: Personnel File
    Human Resources`,
    instructions: [
      "Conduct a pre-disciplinary meeting before issuing the warning",
      "Be specific about the behavior or incident - include dates and facts",
      "Document the employee's explanation, even if you disagree",
      "Clearly state expectations for improvement",
      "Have a witness present when delivering the warning"
    ],
    tips: [
      "Focus on behavior, not personality or attitude",
      "Avoid words like 'always' and 'never' - use specific examples",
      "If employee refuses to sign, document the refusal with a witness",
      "Keep a copy in the personnel file and give one to the employee",
      "Follow up to acknowledge improvement or address continued issues"
    ]
  },
  {
    id: "form-coaching-log",
    category: "performance",
    title: "Coaching & Feedback Log",
    description: "Documentation template for informal coaching conversations and positive feedback.",
    formTemplate: `[AGENCY NAME]
COACHING & FEEDBACK LOG

═══════════════════════════════════════════════════════════════════
EMPLOYEE INFORMATION
═══════════════════════════════════════════════════════════════════

Employee Name: _________________________________________________
Job Title: _____________________________________________________
Supervisor: ____________________________________________________

═══════════════════════════════════════════════════════════════════
COACHING CONVERSATION RECORD
═══════════════════════════════════════════════════════════════════

Date: _________________________ Time: ___________________________
Location: ______________________________________________________

Type of Feedback:
□ Positive Recognition          □ Developmental Coaching
□ Performance Concern          □ Goal Check-In
□ Training Follow-Up           □ Other: _________________________

───────────────────────────────────────────────────────────────────
TOPIC DISCUSSED:
_______________________________________________________________
_______________________________________________________________

SPECIFIC EXAMPLES/OBSERVATIONS:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

EMPLOYEE'S RESPONSE:
_______________________________________________________________
_______________________________________________________________

ACTION ITEMS/NEXT STEPS:
□ ____________________________________________________________
□ ____________________________________________________________
□ ____________________________________________________________

FOLLOW-UP DATE (if applicable): ________________________________

───────────────────────────────────────────────────────────────────
Supervisor Signature: _________________________ Date: ____________

═══════════════════════════════════════════════════════════════════

Date: _________________________ Time: ___________________________
Location: ______________________________________________________

Type of Feedback:
□ Positive Recognition          □ Developmental Coaching
□ Performance Concern          □ Goal Check-In
□ Training Follow-Up           □ Other: _________________________

───────────────────────────────────────────────────────────────────
TOPIC DISCUSSED:
_______________________________________________________________
_______________________________________________________________

SPECIFIC EXAMPLES/OBSERVATIONS:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

EMPLOYEE'S RESPONSE:
_______________________________________________________________
_______________________________________________________________

ACTION ITEMS/NEXT STEPS:
□ ____________________________________________________________
□ ____________________________________________________________
□ ____________________________________________________________

FOLLOW-UP DATE (if applicable): ________________________________

───────────────────────────────────────────────────────────────────
Supervisor Signature: _________________________ Date: ____________

═══════════════════════════════════════════════════════════════════

Date: _________________________ Time: ___________________________
Location: ______________________________________________________

Type of Feedback:
□ Positive Recognition          □ Developmental Coaching
□ Performance Concern          □ Goal Check-In
□ Training Follow-Up           □ Other: _________________________

───────────────────────────────────────────────────────────────────
TOPIC DISCUSSED:
_______________________________________________________________
_______________________________________________________________

SPECIFIC EXAMPLES/OBSERVATIONS:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

EMPLOYEE'S RESPONSE:
_______________________________________________________________
_______________________________________________________________

ACTION ITEMS/NEXT STEPS:
□ ____________________________________________________________
□ ____________________________________________________________
□ ____________________________________________________________

FOLLOW-UP DATE (if applicable): ________________________________

───────────────────────────────────────────────────────────────────
Supervisor Signature: _________________________ Date: ____________`,
    instructions: [
      "Use this log to document both positive feedback AND coaching conversations",
      "Document coaching within 24-48 hours while details are fresh",
      "Keep coaching logs in a supervisor working file, not official personnel file",
      "Transfer to personnel file only if issue escalates to formal discipline",
      "Reference this log during annual performance reviews"
    ],
    tips: [
      "Documenting positive feedback shows balanced management approach",
      "Short, frequent notes are better than long, infrequent documentation",
      "Be specific - 'good job today' isn't useful; describe what they did well",
      "Ask employee to suggest solutions during coaching conversations",
      "If patterns emerge, address them before they become formal discipline"
    ]
  },

  // ===== INVESTIGATION FORMS =====
  {
    id: "form-investigation-documentation",
    category: "performance",
    title: "Investigation Documentation Template",
    description: "Comprehensive template for documenting workplace investigation process, interviews, and evidence.",
    formTemplate: `[AGENCY NAME]
WORKPLACE INVESTIGATION DOCUMENTATION

═══════════════════════════════════════════════════════════════════
CASE INFORMATION
═══════════════════════════════════════════════════════════════════

Case Number: INV-________-________ (Year-Sequential Number)
Date Investigation Opened: _____________________________________
Investigator Name: ___________________________________________
Investigator Title: __________________________________________

Type of Allegation:
□ Harassment          □ Discrimination       □ Retaliation
□ Policy Violation    □ Misconduct           □ Theft/Fraud
□ Safety Violation    □ Attendance Pattern   □ Other: ___________

═══════════════════════════════════════════════════════════════════
COMPLAINT/ALLEGATION DETAILS
═══════════════════════════════════════════════════════════════════

Complainant Name: _____________________________________________
(If anonymous, note: "Anonymous Complaint Received")

Accused Employee Name: ________________________________________
Accused Employee Title: _______________________________________
Accused Employee Supervisor: __________________________________

Date Complaint Received: ______________________________________
How Complaint Was Received: □ Written  □ Verbal  □ Anonymous  □ Third Party

Summary of Allegation (Include specific dates, times, locations, and behaviors):
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

Witnesses Identified:
1. ___________________________ Relationship: ___________________
2. ___________________________ Relationship: ___________________
3. ___________________________ Relationship: ___________________

═══════════════════════════════════════════════════════════════════
INVESTIGATION TIMELINE
═══════════════════════════════════════════════════════════════════

Date/Time              Action Taken                    By Whom
____________  ________________________________  ___________________
____________  ________________________________  ___________________
____________  ________________________________  ___________________
____________  ________________________________  ___________________
____________  ________________________________  ___________________

═══════════════════════════════════════════════════════════════════
EVIDENCE COLLECTED
═══════════════════════════════════════════════════════════════════

Documents Reviewed:
□ Personnel file           □ Time records         □ Email records
□ Incident reports         □ Training records     □ Prior warnings
□ Security footage         □ Text messages        □ Other: _________

Description of Evidence:
_______________________________________________________________
_______________________________________________________________

Physical Evidence (if any):
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
INTERVIEW SUMMARY
═══════════════════════════════════════════════════════════════════
(Attach separate Witness Statement Forms for each interview)

Complainant Interview:
Date: _____________ Time: _____________ Duration: ________________
Key Points: ___________________________________________________
_______________________________________________________________

Accused Employee Interview:
Date: _____________ Time: _____________ Duration: ________________
Key Points: ___________________________________________________
_______________________________________________________________

Witness Interviews Conducted: (List names and dates)
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
CREDIBILITY ASSESSMENT
═══════════════════════════════════════════════════════════════════

Factors Considered:
□ Specificity of accounts    □ Consistency of statements
□ Corroborating evidence     □ Demeanor during interview
□ Motive to lie              □ Pattern of behavior
□ Plausibility of accounts

Credibility Analysis:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
INVESTIGATION STATUS
═══════════════════════════════════════════════════════════════════

□ Open - Investigation in Progress
□ Pending - Awaiting Additional Information
□ Closed - Investigation Complete

Date Investigation Closed: ____________________________________
Reason for Closure: __________________________________________

═══════════════════════════════════════════════════════════════════
DOCUMENTATION RETENTION
═══════════════════════════════════════════════════════════════════

All investigation documentation maintained in:
□ Confidential Investigation File (separate from personnel file)
□ Copies to HR Director
□ Copies to Legal Counsel (if applicable)

Retention Period: Minimum 7 years from date of closure

───────────────────────────────────────────────────────────────────
Investigator Signature: _________________________ Date: ___________
HR Director Review: ____________________________ Date: ___________`,
    instructions: [
      "Open this form immediately upon receiving a complaint or allegation",
      "Assign a unique case number and maintain chronological timeline",
      "Document ALL actions taken during investigation, no matter how small",
      "Keep investigation files separate from regular personnel files",
      "Update this form after each interview or evidence collection"
    ],
    tips: [
      "The timeline section is your proof of prompt, thorough investigation",
      "Be objective - document facts, not opinions or conclusions until the end",
      "If you consult legal counsel, note it in the timeline without details",
      "This document may be subpoenaed - write as if it will be read by a judge",
      "Include negative findings too - 'No evidence found supporting...' is important"
    ]
  },
  {
    id: "form-witness-statement",
    category: "performance",
    title: "Witness Statement Form",
    description: "Standardized form for documenting witness interviews during workplace investigations.",
    formTemplate: `[AGENCY NAME]
WITNESS STATEMENT FORM

═══════════════════════════════════════════════════════════════════
STATEMENT INFORMATION
═══════════════════════════════════════════════════════════════════

Case Number: INV-________-________
Date of Statement: ____________________________________________
Time Started: _________________ Time Ended: ___________________
Location of Interview: ________________________________________
Interviewer Name/Title: _______________________________________

═══════════════════════════════════════════════════════════════════
WITNESS INFORMATION
═══════════════════════════════════════════════════════════════════

Witness Name: _________________________________________________
Job Title: ____________________________________________________
Department: ___________________________________________________
Work Schedule: ________________________________________________
Phone: _____________________ Email: ___________________________
Relationship to Complainant: __________________________________
Relationship to Accused: ______________________________________
How long has witness known both parties? _______________________

═══════════════════════════════════════════════════════════════════
CONFIDENTIALITY NOTICE
═══════════════════════════════════════════════════════════════════

The following statement has been read to the witness:

"This interview is part of an internal investigation. You are 
expected to keep this interview confidential and not discuss it 
with coworkers. Confidentiality protects the integrity of the 
investigation and all parties involved. Retaliation against anyone 
participating in this investigation is strictly prohibited and 
will result in disciplinary action."

Witness acknowledges understanding: □ Yes  □ No
If no, explain: _______________________________________________

═══════════════════════════════════════════════════════════════════
WITNESS STATEMENT
═══════════════════════════════════════════════════════════════════

Opening Question: "Please tell me, in your own words, what you 
know about [brief description of matter being investigated]."

(Document witness response verbatim or as close as possible)
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
FOLLOW-UP QUESTIONS AND RESPONSES
═══════════════════════════════════════════════════════════════════

Q1: _________________________________________________________
A1: _________________________________________________________
_______________________________________________________________

Q2: _________________________________________________________
A2: _________________________________________________________
_______________________________________________________________

Q3: _________________________________________________________
A3: _________________________________________________________
_______________________________________________________________

Q4: _________________________________________________________
A4: _________________________________________________________
_______________________________________________________________

Q5: _________________________________________________________
A5: _________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SPECIFIC DETAILS
═══════════════════════════════════════════════════════════════════

Date(s) of incident(s) witnessed: _____________________________
Time(s): _____________________________________________________
Location(s): _________________________________________________

Who else was present? _________________________________________
_______________________________________________________________

What exactly did you see? (Be specific)
_______________________________________________________________
_______________________________________________________________

What exactly did you hear? (Use exact words if possible)
_______________________________________________________________
_______________________________________________________________

What happened immediately before the incident?
_______________________________________________________________
_______________________________________________________________

What happened immediately after the incident?
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
DOCUMENTATION AWARENESS
═══════════════════════════════════════════════════════════════════

Does the witness have any documents, texts, emails, photos, or 
other evidence related to this matter?
□ Yes  □ No

If yes, describe: _____________________________________________
_______________________________________________________________

Has witness provided copies? □ Yes  □ No (If yes, attach)

═══════════════════════════════════════════════════════════════════
PRIOR KNOWLEDGE
═══════════════════════════════════════════════════════════════════

Has the witness observed similar behavior before?
□ Yes  □ No  □ Unknown

If yes, describe: _____________________________________________
_______________________________________________________________

Has the witness received any reports or complaints from others?
□ Yes  □ No

If yes, describe: _____________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
CREDIBILITY OBSERVATIONS (Investigator Use Only)
═══════════════════════════════════════════════════════════════════

Demeanor during interview: ____________________________________
Consistency of account: _______________________________________
Level of detail provided: _____________________________________
Potential bias or motive: _____________________________________

═══════════════════════════════════════════════════════════════════
WITNESS CERTIFICATION
═══════════════════════════════════════════════════════════════════

"I affirm that the information I have provided in this statement 
is true and accurate to the best of my knowledge. I understand 
that providing false information during an investigation may 
result in disciplinary action."

Witness Signature: ____________________________ Date: __________
Witness Printed Name: _________________________________________

───────────────────────────────────────────────────────────────────
Interviewer Signature: ________________________ Date: __________
Interviewer Printed Name: _____________________________________`,
    instructions: [
      "Complete a separate form for EACH witness interviewed",
      "Interview witnesses separately - never together",
      "Read the confidentiality notice aloud at the start of each interview",
      "Document responses as close to verbatim as possible",
      "Have witness sign the statement before concluding"
    ],
    tips: [
      "Start with open-ended questions before getting specific",
      "Don't lead the witness - ask 'What did you see?' not 'Did you see them argue?'",
      "Allow pauses - witnesses often remember more details after a moment of silence",
      "If witness refuses to sign, note 'Witness declined to sign' and sign it yourself",
      "Complete the credibility section immediately after the interview while fresh"
    ]
  },
  {
    id: "form-investigation-findings",
    category: "performance",
    title: "Investigation Findings Report",
    description: "Final report template summarizing investigation findings, conclusions, and recommended actions.",
    formTemplate: `[AGENCY NAME]
INVESTIGATION FINDINGS REPORT

═══════════════════════════════════════════════════════════════════
REPORT INFORMATION
═══════════════════════════════════════════════════════════════════

Case Number: INV-________-________
Report Date: _________________________________________________
Prepared By: _________________________________________________
Title: _______________________________________________________

CONFIDENTIAL - FOR AUTHORIZED PERSONNEL ONLY
This report contains confidential information and should be 
handled in accordance with agency privacy policies.

═══════════════════════════════════════════════════════════════════
EXECUTIVE SUMMARY
═══════════════════════════════════════════════════════════════════

Nature of Complaint: __________________________________________
_______________________________________________________________

Investigation Duration: From _____________ to _________________

Brief Summary of Findings:
□ Allegation(s) Substantiated
□ Allegation(s) Partially Substantiated
□ Allegation(s) Not Substantiated
□ Inconclusive - Insufficient Evidence

One-paragraph summary of findings:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
PARTIES INVOLVED
═══════════════════════════════════════════════════════════════════

Complainant:
Name: __________________________ Title: _______________________
Department: ____________________ Hire Date: ___________________

Respondent (Accused):
Name: __________________________ Title: _______________________
Department: ____________________ Hire Date: ___________________
Prior Disciplinary History: □ Yes  □ No
If yes, summarize: ____________________________________________

═══════════════════════════════════════════════════════════════════
ALLEGATION(S)
═══════════════════════════════════════════════════════════════════

Allegation 1: ________________________________________________
_______________________________________________________________
Policy/Standard Allegedly Violated: ___________________________

Allegation 2 (if applicable): _________________________________
_______________________________________________________________
Policy/Standard Allegedly Violated: ___________________________

Allegation 3 (if applicable): _________________________________
_______________________________________________________________
Policy/Standard Allegedly Violated: ___________________________

═══════════════════════════════════════════════════════════════════
INVESTIGATION METHODOLOGY
═══════════════════════════════════════════════════════════════════

Interviews Conducted:
Name                    Title                   Date
___________________  _____________________  ___________________
___________________  _____________________  ___________________
___________________  _____________________  ___________________
___________________  _____________________  ___________________

Documents/Evidence Reviewed:
□ Personnel files          □ Time and attendance records
□ Email correspondence     □ Text messages/communications
□ Incident reports         □ Training records
□ Security footage         □ Prior disciplinary records
□ Policies/procedures      □ Other: _________________________

═══════════════════════════════════════════════════════════════════
SUMMARY OF EVIDENCE
═══════════════════════════════════════════════════════════════════

Complainant's Account:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

Respondent's Account:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

Corroborating Evidence:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

Conflicting Evidence:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
CREDIBILITY ANALYSIS
═══════════════════════════════════════════════════════════════════

Factors Considered:
• Inherent plausibility of each account
• Corroboration from other evidence or witnesses
• Specificity and consistency of accounts
• Demeanor during interviews
• Motive to falsify (for all parties)
• Past record of similar behavior

Analysis:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
FINDINGS OF FACT
═══════════════════════════════════════════════════════════════════
(State each finding based on preponderance of evidence standard)

Finding 1: ____________________________________________________
_______________________________________________________________
Supporting Evidence: __________________________________________

Finding 2: ____________________________________________________
_______________________________________________________________
Supporting Evidence: __________________________________________

Finding 3: ____________________________________________________
_______________________________________________________________
Supporting Evidence: __________________________________________

═══════════════════════════════════════════════════════════════════
CONCLUSIONS
═══════════════════════════════════════════════════════════════════

Allegation 1:
□ Substantiated  □ Not Substantiated  □ Inconclusive
Basis for Conclusion: _________________________________________
_______________________________________________________________

Allegation 2 (if applicable):
□ Substantiated  □ Not Substantiated  □ Inconclusive
Basis for Conclusion: _________________________________________
_______________________________________________________________

Allegation 3 (if applicable):
□ Substantiated  □ Not Substantiated  □ Inconclusive
Basis for Conclusion: _________________________________________
_______________________________________________________________

Policy Violations Found:
□ Yes  □ No
If yes, specify policies violated: ____________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
RECOMMENDATIONS
═══════════════════════════════════════════════════════════════════

For Respondent:
□ No action warranted
□ Coaching/counseling
□ Verbal warning
□ Written warning
□ Final written warning
□ Suspension (Duration: __________)
□ Demotion
□ Termination
□ Other: ______________________________________________________

Recommended Action Details:
_______________________________________________________________
_______________________________________________________________

For Complainant:
□ No action needed
□ Safety measures implemented
□ Follow-up meeting scheduled
□ Other: ______________________________________________________

Systemic Recommendations:
□ Policy clarification needed
□ Additional training recommended
□ Process improvement identified
□ Other: ______________________________________________________

Details: ______________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
FOLLOW-UP REQUIRED
═══════════════════════════════════════════════════════════════════

□ Notify complainant of outcome
□ Implement disciplinary action
□ Schedule follow-up with affected parties
□ Monitor workplace dynamics
□ Update policies/procedures
□ Conduct training

Timeline for Follow-Up Actions:
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
APPROVAL
═══════════════════════════════════════════════════════════════════

Investigator Signature: ______________________ Date: ___________
Investigator Printed Name: ___________________________________

HR Director Review: __________________________ Date: ___________
HR Director Printed Name: ____________________________________

Executive Director Review: ____________________ Date: ___________
(Required for termination recommendations)

Legal Counsel Review: ________________________ Date: ___________
(If applicable)

═══════════════════════════════════════════════════════════════════
ATTACHMENTS
═══════════════════════════════════════════════════════════════════

□ Investigation Documentation Template
□ Witness Statement Forms (Number: _____)
□ Documentary Evidence
□ Photos/Screenshots
□ Prior Disciplinary Records
□ Other: ______________________________________________________

───────────────────────────────────────────────────────────────────
DISTRIBUTION: This report is confidential and distributed only to:
□ HR Director  □ Executive Director  □ Legal Counsel  □ Board (if applicable)
Do NOT place in employee personnel file. Maintain in confidential investigation file.`,
    instructions: [
      "Complete this report within 5 business days of concluding the investigation",
      "Use the preponderance of evidence standard (more likely than not)",
      "State findings objectively - avoid inflammatory language",
      "Include all evidence, even evidence that doesn't support your conclusion",
      "Have HR Director review before finalizing"
    ],
    tips: [
      "Write as if this report will be read by a judge or jury - it might be",
      "Be thorough but concise - decision-makers need clear conclusions",
      "Separate facts from conclusions - let the reader follow your reasoning",
      "If evidence is conflicting, explain how you weighed it",
      "Recommendations should be proportionate to the findings"
    ]
  },

  // ===== POLICIES & PROCEDURES FORMS =====
  {
    id: "form-policy-acknowledgment",
    category: "policy",
    title: "Policy Acknowledgment Form",
    description: "Documentation that employee has received, read, and understands agency policies.",
    formTemplate: `[AGENCY NAME]
POLICY ACKNOWLEDGMENT FORM

═══════════════════════════════════════════════════════════════════
EMPLOYEE INFORMATION
═══════════════════════════════════════════════════════════════════

Employee Name: _________________________________________________
Job Title: _____________________________________________________
Department: ____________________________________________________
Date of Hire: __________________________________________________
Date of Acknowledgment: ________________________________________

═══════════════════════════════════════════════════════════════════
POLICIES ACKNOWLEDGED
═══════════════════════════════════════════════════════════════════

I acknowledge that I have received, read, and understand the 
following [Agency Name] policies and procedures:

EMPLOYEE HANDBOOK:
□ Employee Handbook (Version/Date: _________)

OPERATIONAL POLICIES:
□ Code of Conduct and Ethics
□ Attendance and Punctuality Policy
□ Dress Code and Appearance Standards
□ Documentation Requirements and Timeliness
□ Electronic Devices and Social Media Policy
□ Vehicle Use and Transportation Policy

COMPLIANCE POLICIES:
□ HIPAA and Confidentiality Policy
□ Individual Rights Policy
□ Abuse, Neglect, and Exploitation Reporting
□ MUI/UI Reporting Procedures
□ Medication Administration Policy (if applicable)
□ Behavior Support Guidelines

WORKPLACE POLICIES:
□ Anti-Harassment and Non-Discrimination Policy
□ Drug-Free Workplace Policy
□ Workplace Safety and Emergency Procedures
□ Conflict of Interest Policy
□ Progressive Discipline Policy
□ Grievance Procedure

═══════════════════════════════════════════════════════════════════
EMPLOYEE ACKNOWLEDGMENT
═══════════════════════════════════════════════════════════════════

By signing below, I acknowledge and confirm that:

1. I have received copies of or access to all policies checked above.

2. I have read and understand these policies, or have had the 
   opportunity to ask questions about any policies I did not 
   understand.

3. I agree to comply with all agency policies and procedures as a 
   condition of my employment.

4. I understand that policies may be updated periodically and that 
   I am responsible for reviewing updates when notified.

5. I understand that violation of agency policies may result in 
   disciplinary action up to and including termination.

6. I understand that these policies do not constitute a contract 
   of employment and that my employment remains at-will.

QUESTIONS OR CONCERNS:
If you have questions about any policy, please note them here:
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SIGNATURES
═══════════════════════════════════════════════════════════════════

Employee Signature: _________________________ Date: _____________

Print Name: ____________________________________________________

Witness/HR Signature: _______________________ Date: _____________

═══════════════════════════════════════════════════════════════════
FOR HR USE ONLY
═══════════════════════════════════════════════════════════════════

□ Original filed in personnel file
□ Copy provided to employee
□ Questions noted above addressed on: ____________ By: ___________

Notes: _________________________________________________________`,
    instructions: [
      "Have new employees sign on first day of employment",
      "Review acknowledgments annually or when policies significantly change",
      "Ensure employee has time to actually read policies before signing",
      "Keep signed acknowledgments in personnel file permanently",
      "Provide copies of all policies in accessible format"
    ],
    tips: [
      "Don't rush the process - meaningful acknowledgment requires time to read",
      "Consider offering policies in multiple languages if needed",
      "Update this form whenever you add or revise major policies",
      "Electronic acknowledgments are acceptable if properly documented",
      "For remote employees, use video call to review key policies"
    ]
  },
  {
    id: "form-policy-template",
    category: "policy",
    title: "Policy Development Template",
    description: "Standard template for creating consistent, compliant agency policies.",
    formTemplate: `[AGENCY NAME]
POLICY DOCUMENT

═══════════════════════════════════════════════════════════════════
POLICY INFORMATION
═══════════════════════════════════════════════════════════════════

Policy Title: __________________________________________________
Policy Number: _________________ Effective Date: ________________
Department: □ Agency-Wide  □ Specific: _________________________
Supersedes: ____________________________________________________
Approval Authority: ____________________________________________

───────────────────────────────────────────────────────────────────
VERSION CONTROL
───────────────────────────────────────────────────────────────────

| Version | Date       | Author      | Changes Made              |
|---------|------------|-------------|---------------------------|
| 1.0     |            |             | Original policy           |
| 1.1     |            |             |                           |
| 2.0     |            |             |                           |

Next Review Date: ______________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 1: PURPOSE
═══════════════════════════════════════════════════════════════════

[State the reason this policy exists. What problem does it solve? 
What behavior or outcome does it support?]

_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 2: SCOPE
═══════════════════════════════════════════════════════════════════

This policy applies to:
□ All employees
□ Specific positions: _________________________________________
□ Specific programs/locations: ________________________________
□ Contractors/Volunteers: □ Yes  □ No
□ Other: _____________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 3: DEFINITIONS
═══════════════════════════════════════════════════════════════════

[Define any terms that may be unclear or have specific meaning 
within this policy]

Term: _________________________________________________________
Definition: ___________________________________________________

Term: _________________________________________________________
Definition: ___________________________________________________

Term: _________________________________________________________
Definition: ___________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 4: POLICY STATEMENT
═══════════════════════════════════════════════════════════════════

[State the policy clearly and directly. What is required, 
prohibited, or expected?]

_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 5: PROCEDURES
═══════════════════════════════════════════════════════════════════

[Provide step-by-step procedures for implementing this policy]

5.1 ___________________________________________________________
    ___________________________________________________________

5.2 ___________________________________________________________
    ___________________________________________________________

5.3 ___________________________________________________________
    ___________________________________________________________

5.4 ___________________________________________________________
    ___________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 6: RESPONSIBILITIES
═══════════════════════════════════════════════════════════════════

EMPLOYEES are responsible for:
• ______________________________________________________________
• ______________________________________________________________

SUPERVISORS are responsible for:
• ______________________________________________________________
• ______________________________________________________________

HUMAN RESOURCES is responsible for:
• ______________________________________________________________
• ______________________________________________________________

EXECUTIVE DIRECTOR/LEADERSHIP is responsible for:
• ______________________________________________________________
• ______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 7: EXCEPTIONS
═══════════════════════════════════════════════════════════════════

[Describe any permitted exceptions and the process for requesting 
them. If no exceptions are permitted, state that clearly.]

_______________________________________________________________
_______________________________________________________________

Exception requests must be submitted to: ________________________
Approval authority for exceptions: _____________________________

═══════════════════════════════════════════════════════════════════
SECTION 8: CONSEQUENCES OF VIOLATION
═══════════════════════════════════════════════════════════════════

Violation of this policy may result in disciplinary action up to 
and including termination of employment. Specific consequences 
may include:

• ______________________________________________________________
• ______________________________________________________________
• ______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 9: RELATED DOCUMENTS
═══════════════════════════════════════════════════════════════════

Related Policies: ______________________________________________
Related Procedures/SOPs: _______________________________________
Related Forms: _________________________________________________
Applicable Regulations: ________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 10: APPROVAL
═══════════════════════════════════════════════════════════════════

Prepared By: ____________________________ Date: ________________
Reviewed By: ____________________________ Date: ________________
Approved By: ____________________________ Date: ________________

═══════════════════════════════════════════════════════════════════
DISTRIBUTION
═══════════════════════════════════════════════════════════════════

□ Posted on agency intranet/shared drive
□ Included in employee handbook
□ Distributed via email to all staff
□ Training completed on: ___________
□ Acknowledgments collected by: ___________`,
    instructions: [
      "Use this template for all new policy development for consistency",
      "Involve frontline staff in policy development when appropriate",
      "Have policies reviewed by legal counsel before implementation",
      "Ensure policies align with current DODD regulations and OAC",
      "Maintain version history for audit trail"
    ],
    tips: [
      "Write in plain language - avoid legal jargon when possible",
      "Keep policies focused - one topic per policy is easier to manage",
      "Include examples when procedures are complex",
      "Test policies with front-line supervisors before finalizing",
      "Set calendar reminders for annual policy reviews"
    ]
  },
  {
    id: "form-policy-review-checklist",
    category: "policy",
    title: "Annual Policy Review Checklist",
    description: "Systematic review tool to ensure policies remain current and compliant.",
    formTemplate: `[AGENCY NAME]
ANNUAL POLICY REVIEW CHECKLIST

═══════════════════════════════════════════════════════════════════
REVIEW INFORMATION
═══════════════════════════════════════════════════════════════════

Reviewer Name: _________________________________________________
Review Period: _________________________________________________
Date of Review: ________________________________________________

═══════════════════════════════════════════════════════════════════
POLICY INVENTORY
═══════════════════════════════════════════════════════════════════

Policy Name                      | Last Updated | Status
─────────────────────────────────|──────────────|──────────────────
                                 |              | □ Current □ Update
                                 |              | □ Current □ Update
                                 |              | □ Current □ Update
                                 |              | □ Current □ Update
                                 |              | □ Current □ Update
                                 |              | □ Current □ Update
                                 |              | □ Current □ Update
                                 |              | □ Current □ Update
                                 |              | □ Current □ Update
                                 |              | □ Current □ Update

═══════════════════════════════════════════════════════════════════
REVIEW CRITERIA - FOR EACH POLICY, VERIFY:
═══════════════════════════════════════════════════════════════════

LEGAL & REGULATORY COMPLIANCE:
□ Policy complies with current DODD rules and OAC requirements
□ Policy reflects any regulatory changes in the past year
□ Policy complies with federal laws (FMLA, ADA, FLSA, etc.)
□ Policy complies with state employment laws
□ No conflict with collective bargaining agreement (if applicable)

ALIGNMENT WITH PRACTICE:
□ Policy reflects how things are actually done
□ Procedures are still practical and achievable
□ No complaints or confusion from staff about this policy
□ No incidents where policy was unclear or contradictory

CLARITY & ACCESSIBILITY:
□ Policy is written in clear, understandable language
□ Definitions are current and accurate
□ Procedures are step-by-step and actionable
□ Policy is accessible to all staff who need it

CONSISTENCY:
□ Policy does not conflict with other agency policies
□ Policy has been applied consistently across the organization
□ Exception process (if any) is clear and documented

═══════════════════════════════════════════════════════════════════
POLICIES REQUIRING UPDATE
═══════════════════════════════════════════════════════════════════

Policy: ________________________________________________________
Reason for Update: _____________________________________________
_______________________________________________________________
Priority: □ High  □ Medium  □ Low
Assigned To: ____________________ Due Date: ____________________

Policy: ________________________________________________________
Reason for Update: _____________________________________________
_______________________________________________________________
Priority: □ High  □ Medium  □ Low
Assigned To: ____________________ Due Date: ____________________

Policy: ________________________________________________________
Reason for Update: _____________________________________________
_______________________________________________________________
Priority: □ High  □ Medium  □ Low
Assigned To: ____________________ Due Date: ____________________

═══════════════════════════════════════════════════════════════════
NEW POLICIES NEEDED
═══════════════════════════════════════════════════════════════════

Topic: _________________________________________________________
Reason: ________________________________________________________
Priority: □ High  □ Medium  □ Low
Assigned To: ____________________ Due Date: ____________________

Topic: _________________________________________________________
Reason: ________________________________________________________
Priority: □ High  □ Medium  □ Low
Assigned To: ____________________ Due Date: ____________________

═══════════════════════════════════════════════════════════════════
POLICIES TO RETIRE/ARCHIVE
═══════════════════════════════════════════════════════════════════

Policy: ________________________________________________________
Reason: ________________________________________________________

Policy: ________________________________________________________
Reason: ________________________________________________________

═══════════════════════════════════════════════════════════════════
TRAINING NEEDS IDENTIFIED
═══════════════════════════════════════════════════════════════════

□ Supervisors need refresher training on: ______________________
□ All staff need training on new/revised policy: _______________
□ Specific departments need training on: _______________________

═══════════════════════════════════════════════════════════════════
REVIEW SUMMARY
═══════════════════════════════════════════════════════════════════

Total Policies Reviewed: _______________________________________
Policies Requiring Update: _____________________________________
New Policies Needed: __________________________________________
Policies to Retire: ___________________________________________

Overall Assessment:
□ Policy manual is current and compliant
□ Minor updates needed (specify above)
□ Significant updates needed (specify above)

Next Review Scheduled: ________________________________________

═══════════════════════════════════════════════════════════════════
SIGNATURES
═══════════════════════════════════════════════════════════════════

Reviewer Signature: ________________________ Date: ______________
HR Director Signature: ______________________ Date: ______________
Executive Director Signature: ________________ Date: ______________`,
    instructions: [
      "Schedule annual policy reviews in advance - don't let them slip",
      "Involve relevant department heads in reviewing their policies",
      "Check DODD bulletins and OAC changes before reviewing policies",
      "Document all review decisions, even for policies that don't change",
      "Track update assignments to completion"
    ],
    tips: [
      "Create a rolling review calendar so all policies aren't reviewed at once",
      "Ask front-line staff what policies are confusing or outdated",
      "Review incident reports and grievances for policy gaps",
      "Consider external audit findings when prioritizing updates",
      "Archive old versions - don't delete them"
    ]
  },
  {
    id: "form-policy-exception-request",
    category: "policy",
    title: "Policy Exception Request Form",
    description: "Formal request and approval process for deviating from standard policy.",
    formTemplate: `[AGENCY NAME]
POLICY EXCEPTION REQUEST FORM

═══════════════════════════════════════════════════════════════════
REQUEST INFORMATION
═══════════════════════════════════════════════════════════════════

Date of Request: _______________________________________________
Requestor Name: ________________________________________________
Position/Title: ________________________________________________
Department/Program: ____________________________________________
Supervisor Name: _______________________________________________

═══════════════════════════════════════════════════════════════════
EXCEPTION DETAILS
═══════════════════════════════════════════════════════════════════

Policy Name/Number: ____________________________________________
Specific Policy Section: _______________________________________

Type of Exception:
□ One-time exception for specific situation
□ Ongoing exception for specific employee
□ Ongoing exception for specific program/location
□ Other: ______________________________________________________

───────────────────────────────────────────────────────────────────
WHAT IS BEING REQUESTED?
Describe specifically what deviation from policy is being requested:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

───────────────────────────────────────────────────────────────────
WHY IS THIS EXCEPTION NEEDED?
Explain the circumstances that require a policy exception:
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
_______________________________________________________________

───────────────────────────────────────────────────────────────────
DURATION OF EXCEPTION (if approved):
Start Date: ______________________ End Date: ___________________
□ Indefinite (explain why): ____________________________________

───────────────────────────────────────────────────────────────────
ALTERNATIVE SOLUTIONS CONSIDERED:
What other options were considered before requesting an exception?
_______________________________________________________________
_______________________________________________________________

═══════════════════════════════════════════════════════════════════
IMPACT ANALYSIS
═══════════════════════════════════════════════════════════════════

Impact on Individuals Served:
□ No impact  □ Positive impact  □ Potential negative impact
Explain: ______________________________________________________
_______________________________________________________________

Impact on Other Employees:
□ No impact  □ May create fairness concerns
Explain: ______________________________________________________
_______________________________________________________________

Compliance Considerations:
□ No regulatory concerns
□ May impact DODD compliance (explain): ________________________
□ May impact other regulatory compliance (explain): ____________
_______________________________________________________________

Precedent Concerns:
□ This is a unique situation unlikely to recur
□ Similar requests may be expected from others
□ This creates precedent for: _________________________________

═══════════════════════════════════════════════════════════════════
SUPERVISOR RECOMMENDATION
═══════════════════════════════════════════════════════════════════

□ Recommend approval
□ Recommend approval with modifications: _______________________
□ Do not recommend approval

Supervisor Comments: ___________________________________________
_______________________________________________________________

Supervisor Signature: _______________________ Date: _____________

═══════════════════════════════════════════════════════════════════
HR REVIEW
═══════════════════════════════════════════════════════════════════

□ Legal/compliance concerns identified: ________________________
□ Precedent concerns: _________________________________________
□ Alternative recommendation: _________________________________

HR Signature: ______________________________ Date: ______________

═══════════════════════════════════════════════════════════════════
APPROVAL DECISION
═══════════════════════════════════════════════════════════════════

□ APPROVED as requested
□ APPROVED with modifications: ________________________________
  ___________________________________________________________
□ DENIED

Reason for Decision: __________________________________________
_______________________________________________________________
_______________________________________________________________

Conditions of Approval (if applicable):
_______________________________________________________________
_______________________________________________________________

Review Date (for ongoing exceptions): __________________________

Approval Authority Signature: _________________ Date: ___________
Print Name: ___________________________________________________
Title: ________________________________________________________

═══════════════════════════════════════════════════════════════════
DISTRIBUTION
═══════════════════════════════════════════════════════════════════

□ Copy to requestor
□ Copy to employee's personnel file (if employee-specific)
□ Copy to HR department file
□ Copy to department/program file

═══════════════════════════════════════════════════════════════════
FOR ONGOING EXCEPTIONS: REVIEW LOG
═══════════════════════════════════════════════════════════════════

Review Date: _________________ Reviewer: _______________________
□ Exception still needed  □ Exception no longer needed  □ Modify
Notes: ________________________________________________________

Review Date: _________________ Reviewer: _______________________
□ Exception still needed  □ Exception no longer needed  □ Modify
Notes: ________________________________________________________`,
    instructions: [
      "All policy exception requests should go through formal approval process",
      "Consider precedent impact before approving - similar situations should receive similar treatment",
      "Document the business rationale for approval or denial",
      "Set review dates for ongoing exceptions - they shouldn't last indefinitely",
      "Consult legal counsel for exceptions that may have compliance implications"
    ],
    tips: [
      "If you get multiple exception requests for the same policy, the policy may need revision",
      "Exceptions for one employee create expectations for others - be consistent",
      "Don't grant exceptions verbally - always document",
      "Consider whether the exception accommodates a disability or protected status",
      "Denials should explain why and suggest alternatives when possible"
    ]
  },
  // ===== EMPLOYEE EVALUATION FORMS =====
  {
    id: "form-90-day-evaluation",
    category: "performance",
    title: "90-Day New Hire Evaluation (IPAD)",
    description: "Comprehensive 90-day probationary period evaluation based on IPAD methodology by Dr. Lyman Montgomery.",
    formTemplate: `[AGENCY NAME]
90-DAY NEW HIRE EVALUATION
Individual Performance Assessment Design (IPAD) Framework
Based on methodology by Dr. Lyman A. Montgomery, MBA

═══════════════════════════════════════════════════════════════════
EMPLOYEE INFORMATION
═══════════════════════════════════════════════════════════════════

Employee Name: _________________________________________________
Job Title: _____________________________________________________
Department/Program: ____________________________________________
Supervisor: ____________________________________________________
Date of Hire: __________________________________________________
90-Day Review Date: ____________________________________________

═══════════════════════════════════════════════════════════════════
RATING SCALE
═══════════════════════════════════════════════════════════════════

4 = Exceptional - Exceeds all requirements; ready for additional responsibility
3 = Meets Requirements - Solid performance; on track for success
2 = Needs Improvement - Some gaps; additional support/training needed
1 = Does Not Meet Requirements - Significant concerns; may not be suitable

═══════════════════════════════════════════════════════════════════
SECTION 1: CORE COMPETENCIES
═══════════════════════════════════════════════════════════════════

COOPERATION                                                 SCORE: [ ]
Willingness to assist co-workers; adaptability when schedules 
must be changed; willingness to work extra hours when needed.
Comments: _____________________________________________________
______________________________________________________________

ATTENDANCE & PUNCTUALITY                                    SCORE: [ ]
Reports to work on time; stays as needed; follows call-off 
procedures; reliable scheduling.
Comments: _____________________________________________________
______________________________________________________________

INITIATIVE                                                  SCORE: [ ]
Sees when something needs to be done and does it without being 
asked; proactive problem-solving.
Comments: _____________________________________________________
______________________________________________________________

DEPENDABILITY                                               SCORE: [ ]
Can be counted on to carry out assignments; follows through on 
commitments; meets deadlines.
Comments: _____________________________________________________
______________________________________________________________

ATTITUDE                                                    SCORE: [ ]
Offers assistance willingly; makes positive contribution to morale; 
maintains professional demeanor.
Comments: _____________________________________________________
______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 2: JOB-SPECIFIC PERFORMANCE
═══════════════════════════════════════════════════════════════════

JUDGMENT                                                    SCORE: [ ]
Demonstrates good judgment in handling routine problems; makes 
appropriate decisions within scope of authority.
Comments: _____________________________________________________
______________________________________________________________

COMMUNICATION                                               SCORE: [ ]
Keeps manager and coworkers informed; demonstrates written and 
verbal communication skills appropriate for role.
Comments: _____________________________________________________
______________________________________________________________

PRODUCTIVITY                                                SCORE: [ ]
Work completion is consistently adequate for training level; 
quality meets standards.
Comments: _____________________________________________________
______________________________________________________________

INTERPERSONAL RELATIONSHIPS                                 SCORE: [ ]
Maintains positive relations with management, coworkers, and 
individuals served/their families.
Comments: _____________________________________________________
______________________________________________________________

ORGANIZATIONAL SKILLS                                       SCORE: [ ]
Performs work in an organized and efficient manner; manages time 
effectively.
Comments: _____________________________________________________
______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 3: TRAINING COMPLETION
═══════════════════════════════════════════════════════════════════

Required Training Status:
□ Orientation completed on: ___________________________________
□ DODD DSP training completed: □ Yes □ In Progress □ Not Started
□ Medication Administration: □ Yes □ In Progress □ N/A
□ CPR/First Aid: □ Yes □ In Progress
□ Agency-specific training: □ Yes □ In Progress
□ Individual-specific training: □ Yes □ In Progress

Comments on Training Progress: _________________________________
______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 4: 90-DAY ASSESSMENT SUMMARY
═══════════════════════════════════════════════════════════════════

OVERALL PERFORMANCE RATING:                                 SCORE: [ ]

Total Score (sum of 10 competencies): _________ / 40

□ PROBATION SUCCESSFULLY COMPLETED
  Employee has demonstrated competence and is recommended for 
  continuation of employment.

□ PROBATION EXTENDED
  Additional time needed to assess performance.
  Extension Period: _______ days    New End Date: ______________
  Specific areas requiring improvement: ________________________
  ______________________________________________________________

□ PROBATION NOT SUCCESSFULLY COMPLETED
  Employee has not demonstrated required competence.
  Recommended Action: □ Termination □ Transfer □ Other: _________

═══════════════════════════════════════════════════════════════════
SECTION 5: DEVELOPMENT PLAN
═══════════════════════════════════════════════════════════════════

Strengths Demonstrated:
______________________________________________________________
______________________________________________________________

Areas for Continued Development:
______________________________________________________________
______________________________________________________________

Goals for Next Review Period:
1. ____________________________________________________________
2. ____________________________________________________________
3. ____________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 6: SIGNATURES
═══════════════════════════════════════════════════════════════════

SUPERVISOR:
I have reviewed this employee's performance during the probationary 
period and certify this evaluation is accurate.

Signature: __________________________ Date: ____________________
Print Name: _____________________________________________________

EMPLOYEE:
My signature acknowledges that I have received and discussed this 
evaluation. I understand I may submit written comments.

Signature: __________________________ Date: ____________________
□ Employee declined to sign. Witness: ___________________________

Employee Comments (optional):
______________________________________________________________
______________________________________________________________
______________________________________________________________

HR REVIEW:
Signature: __________________________ Date: ____________________`,
    instructions: [
      "Schedule 90-day review before probation ends - don't let it slip",
      "Gather input from all supervisors who have worked with new hire",
      "Review training completion records before evaluation",
      "Have specific examples ready for each rating",
      "Conduct in private, allow time for employee questions"
    ],
    tips: [
      "If extension is needed, be specific about what must improve",
      "Document any concerns throughout probation - don't save them for review",
      "Focus on observable behaviors, not personality traits",
      "Compare against job description and training standards",
      "New hires should show improvement trajectory, even if not yet proficient"
    ]
  },
  {
    id: "form-annual-evaluation-ipad",
    category: "performance",
    title: "Annual Employee Evaluation (IPAD)",
    description: "Comprehensive annual performance evaluation using IPAD methodology for experienced staff.",
    formTemplate: `[AGENCY NAME]
ANNUAL EMPLOYEE PERFORMANCE EVALUATION
Individual Performance Assessment Design (IPAD) Framework
Based on methodology by Dr. Lyman A. Montgomery, MBA

═══════════════════════════════════════════════════════════════════
EMPLOYEE INFORMATION
═══════════════════════════════════════════════════════════════════

Employee Name: _________________________________________________
Job Title: _____________________________________________________
Department/Program: ____________________________________________
Supervisor: ____________________________________________________
Review Period: From ______________ To ______________
Years of Service: ______________________________________________

═══════════════════════════════════════════════════════════════════
RATING SCALE - DESCRIPTIVE SCALE PERFORMANCE EVALUATION
═══════════════════════════════════════════════════════════════════

5 = Exceptional - Consistently exceeds all requirements; role model
4 = Exceeds Requirements - Frequently surpasses expectations
3 = Meets Requirements - Solid, reliable performance
2 = Needs Improvement - Performance gaps require attention
1 = Does Not Meet Requirements - Immediate improvement required

═══════════════════════════════════════════════════════════════════
SECTION 1: CORE COMPETENCIES
(Evaluate against job description and performance standards)
═══════════════════════════════════════════════════════════════════

COOPERATION                                                 SCORE: [ ]
Willingness to assist co-workers; adaptability when schedules 
must be changed; willingness to work extra hours when needed.

Specific Examples: _____________________________________________
______________________________________________________________
______________________________________________________________

ATTENDANCE & PUNCTUALITY                                    SCORE: [ ]
Reports to work on time; stays as needed; reliable; follows 
call-off procedures appropriately.

Attendance Record This Period:
□ Excellent (0-2 occurrences)  □ Good (3-5)  □ Needs Improvement (6+)
Specific Examples: _____________________________________________
______________________________________________________________

INITIATIVE                                                  SCORE: [ ]
Sees when something needs to be done and does it; proactive 
problem-solving; suggests improvements.

Specific Examples: _____________________________________________
______________________________________________________________
______________________________________________________________

DEPENDABILITY                                               SCORE: [ ]
Can be counted on to carry out assignments; follows through 
on commitments; meets deadlines consistently.

Specific Examples: _____________________________________________
______________________________________________________________
______________________________________________________________

ATTITUDE                                                    SCORE: [ ]
Offers assistance willingly; makes positive contribution to 
morale; professional demeanor; represents agency positively.

Specific Examples: _____________________________________________
______________________________________________________________
______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 2: JOB-SPECIFIC PERFORMANCE
═══════════════════════════════════════════════════════════════════

JUDGMENT                                                    SCORE: [ ]
Demonstrates good judgment in handling routine and complex 
problems; makes appropriate decisions within scope.

Specific Examples: _____________________________________________
______________________________________________________________
______________________________________________________________

COMMUNICATION                                               SCORE: [ ]
Keeps manager and coworkers informed; excellent written and 
verbal communication; documents appropriately.

Specific Examples: _____________________________________________
______________________________________________________________
______________________________________________________________

PRODUCTIVITY                                                SCORE: [ ]
Work completion is consistently high; quality meets or exceeds 
standards; efficient use of time.

Specific Examples: _____________________________________________
______________________________________________________________
______________________________________________________________

INTERPERSONAL RELATIONSHIPS                                 SCORE: [ ]
Maintains positive relations with management, coworkers, 
individuals served, and families.

Specific Examples: _____________________________________________
______________________________________________________________
______________________________________________________________

ORGANIZATIONAL SKILLS                                       SCORE: [ ]
Performs work in an organized and efficient manner; manages 
time effectively; prioritizes appropriately.

Specific Examples: _____________________________________________
______________________________________________________________
______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 3: ROLE-SPECIFIC COMPETENCIES (if applicable)
═══════════════════════════════════════════════════════════════════

For DSP/Direct Care Staff:
PERSON-CENTERED APPROACH                                    SCORE: [ ]
Respects individual choices; promotes independence; follows 
ISPs accurately.
Comments: _____________________________________________________

BEHAVIORAL SUPPORT                                          SCORE: [ ]
Uses positive approaches; de-escalates effectively; follows 
behavior support plans.
Comments: _____________________________________________________

For Supervisors/Managers:
LEADERSHIP                                                  SCORE: [ ]
Provides clear direction; develops staff; addresses issues 
promptly and fairly.
Comments: _____________________________________________________

TEAM DEVELOPMENT                                            SCORE: [ ]
Builds cohesive teams; delegates appropriately; recognizes 
contributions.
Comments: _____________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 4: GOALS FROM PREVIOUS REVIEW
═══════════════════════════════════════════════════════════════════

Goal 1: ________________________________________________________
Status: □ Achieved □ Partially Achieved □ Not Achieved □ N/A
Comments: _____________________________________________________

Goal 2: ________________________________________________________
Status: □ Achieved □ Partially Achieved □ Not Achieved □ N/A
Comments: _____________________________________________________

Goal 3: ________________________________________________________
Status: □ Achieved □ Partially Achieved □ Not Achieved □ N/A
Comments: _____________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 5: OVERALL ASSESSMENT
═══════════════════════════════════════════════════════════════════

OVERALL PERFORMANCE RATING:                                 SCORE: [ ]

Total Score (sum of 10 core competencies): _________ / 50

Performance Category:
□ Exceptional (45-50): Consistently exceeds expectations
□ Exceeds Requirements (38-44): Strong performer
□ Meets Requirements (30-37): Solid, reliable performance  
□ Needs Improvement (20-29): Performance plan recommended
□ Does Not Meet (Below 20): Immediate action required

KEY ACCOMPLISHMENTS THIS PERIOD:
______________________________________________________________
______________________________________________________________
______________________________________________________________

AREAS REQUIRING IMPROVEMENT:
______________________________________________________________
______________________________________________________________
______________________________________________________________

═══════════════════════════════════════════════════════════════════
SECTION 6: DEVELOPMENT PLAN
═══════════════════════════════════════════════════════════════════

GOALS FOR NEXT REVIEW PERIOD:

Goal 1: ________________________________________________________
Measurement: ___________________________________________________
Target Date: ___________________________________________________

Goal 2: ________________________________________________________
Measurement: ___________________________________________________
Target Date: ___________________________________________________

Goal 3: ________________________________________________________
Measurement: ___________________________________________________
Target Date: ___________________________________________________

TRAINING/DEVELOPMENT NEEDS:
□ Required training due: _______________________________________
□ Professional development: ____________________________________
□ Career growth opportunities: _________________________________

═══════════════════════════════════════════════════════════════════
SECTION 7: SIGNATURES
═══════════════════════════════════════════════════════════════════

SUPERVISOR:
I have discussed this evaluation with the employee and certify 
that it accurately reflects their performance during this period.

Signature: __________________________ Date: ____________________
Print Name: _____________________________________________________

EMPLOYEE:
My signature acknowledges receipt and discussion of this evaluation. 
I understand I may submit written comments within 10 business days.

Signature: __________________________ Date: ____________________
□ Employee declined to sign. Witness: ___________________________

Employee Comments:
______________________________________________________________
______________________________________________________________
______________________________________________________________

NEXT LEVEL REVIEW (if required):
Signature: __________________________ Date: ____________________
Title: __________________________________________________________`,
    instructions: [
      "Schedule evaluation meeting at least 1 week in advance",
      "Review previous evaluation, goals, and documentation before writing",
      "Gather input from others who work with employee (360 feedback)",
      "Have specific examples for each rating - avoid generalizations",
      "Allow adequate time for two-way discussion"
    ],
    tips: [
      "Avoid the Recency Error - consider entire review period",
      "Avoid the Halo Effect - rate each competency independently",
      "Avoid Leniency Error - differentiate between good and exceptional",
      "Avoid Central Tendency - don't rate everyone as 'meets expectations'",
      "Focus on observable behaviors and measurable outcomes"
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
