// Daily motivation tips for 90-day compliance journey

export interface MotivationTip {
  day: number;
  phase: number;
  title: string;
  message: string;
  tip: string;
  emoji: string;
  category: "mindset" | "action" | "team" | "celebration" | "perspective";
}

export const motivationTips: MotivationTip[] = [
  // Phase 1: Foundation (Days 90-61)
  { day: 90, phase: 1, title: "Day 1: A Fresh Start", message: "Today marks the beginning of your 90-day journey. You have 90 days to prepare—that's plenty of time!", tip: "Start by reviewing the 8-phase overview. Knowledge reduces anxiety.", emoji: "🚀", category: "mindset" },
  { day: 89, phase: 1, title: "Foundation First", message: "Great buildings need great foundations. Today, focus on setting up your binder structure.", tip: "Gather all 13 tab dividers and label them clearly.", emoji: "🏗️", category: "action" },
  { day: 88, phase: 1, title: "Team Momentum", message: "Share the 90-day plan with your team. When everyone knows the goal, magic happens.", tip: "Hold a 15-minute kickoff meeting to get everyone aligned.", emoji: "👥", category: "team" },
  { day: 87, phase: 1, title: "One Step at a Time", message: "You don't have to do everything today. Focus on one task and do it well.", tip: "Complete one binder tab today—quality over quantity.", emoji: "👟", category: "perspective" },
  { day: 86, phase: 1, title: "Document Detective", message: "Finding documents is like treasure hunting. Each piece you find is a step toward success.", tip: "Check your email archives for old certifications and training records.", emoji: "🔍", category: "action" },
  { day: 85, phase: 1, title: "Celebrate Small Wins", message: "You've been at this for 5 days! Celebrate the progress you've made.", tip: "Take a moment to acknowledge what you've accomplished so far.", emoji: "🎉", category: "celebration" },
  { day: 84, phase: 1, title: "Policy Power", message: "Policies aren't just paperwork—they're your roadmap to compliance.", tip: "Create a simple policy inventory spreadsheet today.", emoji: "📋", category: "action" },
  { day: 83, phase: 1, title: "Weekend Warrior", message: "Use weekends wisely. Even 30 minutes of prep makes a difference.", tip: "Review one policy section during a quiet moment.", emoji: "☀️", category: "perspective" },
  { day: 82, phase: 1, title: "Staff Files Matter", message: "Your team's documentation reflects your organizational excellence.", tip: "Start a background check expiration tracker today.", emoji: "📁", category: "action" },
  { day: 81, phase: 1, title: "10 Days In!", message: "You're 10 days into your journey. That's 11% of the way there!", tip: "Review your progress and adjust your pace if needed.", emoji: "📊", category: "celebration" },
  { day: 80, phase: 1, title: "Training Treasure", message: "Training records are gold during audits. Start gathering them now.", tip: "Create a training completion log for each staff member.", emoji: "📜", category: "action" },
  { day: 79, phase: 1, title: "Mindset Matters", message: "The audit isn't a test—it's an opportunity to showcase your great work.", tip: "Reframe any anxiety as excitement for showing your excellence.", emoji: "🧠", category: "mindset" },
  { day: 78, phase: 1, title: "Delegate & Elevate", message: "You don't have to do everything alone. Assign tasks to capable team members.", tip: "Identify 3 tasks you can delegate today.", emoji: "🤝", category: "team" },
  { day: 77, phase: 1, title: "Quality Check", message: "Better to find gaps now than during the audit. Be your own harshest critic.", tip: "Do a quick review of the first 3 tabs in your binder.", emoji: "✅", category: "action" },
  { day: 76, phase: 1, title: "Two Weeks Strong", message: "You've maintained momentum for two weeks. That's leadership in action!", tip: "Share a progress update with your team—transparency builds trust.", emoji: "💪", category: "celebration" },
  { day: 75, phase: 1, title: "Incident Review", message: "Incident documentation shows you handle challenges professionally.", tip: "Review your incident log for the past 6 months.", emoji: "📝", category: "action" },
  { day: 74, phase: 1, title: "Rights Champion", message: "Protecting individual rights is at the heart of what you do.", tip: "Verify all rights restriction documentation is current.", emoji: "⚖️", category: "perspective" },
  { day: 73, phase: 1, title: "Billing Basics", message: "Clean billing practices reflect organizational integrity.", tip: "Cross-check 3 service logs against billing records.", emoji: "💰", category: "action" },
  { day: 72, phase: 1, title: "QA Foundations", message: "Quality assurance isn't about finding faults—it's about continuous improvement.", tip: "Review your internal monitoring schedule.", emoji: "📈", category: "mindset" },
  { day: 71, phase: 1, title: "Past Findings", message: "Previous findings are learning opportunities, not embarrassments.", tip: "Gather all past audit reports and POCs.", emoji: "📚", category: "action" },
  { day: 70, phase: 1, title: "20 Days Done!", message: "You're past the 20-day mark. Foundation work is almost complete!", tip: "Pat yourself on the back—you're making real progress.", emoji: "🌟", category: "celebration" },
  { day: 69, phase: 1, title: "Attestation Ready", message: "Sometimes documents are missing—attestations explain why professionally.", tip: "Create a blank attestation template for your binder.", emoji: "✍️", category: "action" },
  { day: 68, phase: 1, title: "Team Check-In", message: "Touch base with your team. How are they feeling about the prep?", tip: "Schedule brief 1:1s with key staff members.", emoji: "💬", category: "team" },
  { day: 67, phase: 1, title: "Organization is Key", message: "An organized binder impresses auditors before they even start reviewing.", tip: "Add page numbers and a table of contents to each tab.", emoji: "🗂️", category: "action" },
  { day: 66, phase: 1, title: "Almost Phase 2!", message: "You're nearing the end of the Foundation phase. Take stock of your progress.", tip: "Review the Foundation checklist—what's complete, what needs work?", emoji: "🎯", category: "perspective" },
  { day: 65, phase: 1, title: "Deep Breath", message: "You're doing great. Take a moment to appreciate how far you've come.", tip: "Practice a 2-minute breathing exercise to stay centered.", emoji: "🌬️", category: "mindset" },
  { day: 64, phase: 1, title: "Final Foundation Push", message: "Last few days of Phase 1. Finish strong!", tip: "Complete any remaining binder tabs today.", emoji: "🏃", category: "action" },
  { day: 63, phase: 1, title: "Transition Time", message: "You're about to enter the Documentation Review phase. You've built a solid base!", tip: "Review Phase 2 tasks to prepare for what's next.", emoji: "🔄", category: "perspective" },
  { day: 62, phase: 1, title: "Foundation Complete!", message: "Congratulations! You've completed the Foundation phase. Phase 2 begins tomorrow!", tip: "Celebrate this milestone—you've earned it.", emoji: "🏆", category: "celebration" },
  
  // Phase 2: Documentation Review (Days 60-31)
  { day: 61, phase: 2, title: "Phase 2 Begins!", message: "Welcome to Documentation Review! Time to verify everything is in order.", tip: "Start with your most critical files first.", emoji: "📑", category: "action" },
  { day: 60, phase: 2, title: "60-Day Mark", message: "You have 60 days left. That's 2 full months—you're right on track!", tip: "Create a 60-day checklist with weekly milestones.", emoji: "📅", category: "perspective" },
  { day: 55, phase: 2, title: "Halfway to Halfway", message: "You're 35 days in and gaining momentum!", tip: "Review 5 individual files today for completeness.", emoji: "🎢", category: "action" },
  { day: 50, phase: 2, title: "50 Days to Go!", message: "The countdown continues! You're making excellent progress.", tip: "Focus on ISP documentation today.", emoji: "⏱️", category: "celebration" },
  { day: 45, phase: 2, title: "Momentum Builder", message: "Keep the energy up! Your preparation will pay off.", tip: "Tackle the most challenging documentation today.", emoji: "⚡", category: "mindset" },
  { day: 40, phase: 2, title: "Cross-Reference Check", message: "Great documentation connects—make sure your files tell a cohesive story.", tip: "Verify that ISPs match service documentation.", emoji: "🔗", category: "action" },
  { day: 35, phase: 2, title: "Team Huddle", message: "Bring your team together for a documentation review session.", tip: "Assign each team member a file to review thoroughly.", emoji: "🏈", category: "team" },
  { day: 32, phase: 2, title: "Phase 2 Wrap-Up", message: "Documentation Review is almost complete. Finish any remaining items!", tip: "Do a final sweep of all files before Phase 3.", emoji: "✨", category: "action" },
  
  // Phase 3: Mock Audit (Days 30-15)
  { day: 31, phase: 3, title: "30-Day Countdown!", message: "One month to go! Time to conduct your mock audit.", tip: "Schedule your mock audit for this week.", emoji: "🔔", category: "action" },
  { day: 30, phase: 3, title: "Mock Audit Day!", message: "Today, pretend you're the auditor. What would you find?", tip: "Walk through your facility with fresh eyes.", emoji: "🔬", category: "action" },
  { day: 28, phase: 3, title: "Gap Analysis", message: "The mock audit revealed areas to improve. That's the point!", tip: "Create an action plan for each identified gap.", emoji: "📋", category: "action" },
  { day: 25, phase: 3, title: "Fix Forward", message: "Every gap you fix now is one less concern during the real audit.", tip: "Focus on high-priority fixes first.", emoji: "🔧", category: "action" },
  { day: 22, phase: 3, title: "Three Weeks Out", message: "21 days remaining. Stay focused and keep pushing!", tip: "Do a second mini mock audit to verify fixes.", emoji: "3️⃣", category: "perspective" },
  { day: 20, phase: 3, title: "20 Days Strong!", message: "You're in the final stretch. Everything you've done has prepared you.", tip: "Review the Mock Audit phase checklist for completion.", emoji: "💪", category: "celebration" },
  { day: 18, phase: 3, title: "Confidence Builder", message: "You know your organization better than any auditor ever will.", tip: "List 5 things you're most proud of about your agency.", emoji: "😊", category: "mindset" },
  { day: 16, phase: 3, title: "Phase Transition", message: "Mock Audit phase is wrapping up. Q&A Training begins soon!", tip: "Gather common surveyor questions for staff practice.", emoji: "🔄", category: "action" },
  
  // Phase 4: Q&A Training (Days 14-8)
  { day: 15, phase: 4, title: "Two Weeks to Go!", message: "14 days out. Time to prepare your staff for surveyor questions.", tip: "Schedule Q&A training sessions this week.", emoji: "❓", category: "action" },
  { day: 14, phase: 4, title: "Interview Prep", message: "Staff interviews can make or break an audit. Preparation is key.", tip: "Practice the top 10 surveyor questions with your team.", emoji: "🎤", category: "team" },
  { day: 12, phase: 4, title: "Confidence Coaching", message: "Help your team feel confident, not nervous, about the audit.", tip: "Remind staff: Be honest, be brief, be helpful.", emoji: "🌟", category: "mindset" },
  { day: 10, phase: 4, title: "10-Day Countdown!", message: "Single digits coming! You've got this!", tip: "Do a final round of Q&A practice with your team.", emoji: "🔟", category: "celebration" },
  { day: 9, phase: 4, title: "Role Play Day", message: "Practice makes perfect. Role play surveyor scenarios.", tip: "Have staff take turns being the 'surveyor' and 'interviewee.'", emoji: "🎭", category: "team" },
  
  // Phase 5: Final Week Prep (Days 7-2)
  { day: 8, phase: 5, title: "One Week Away!", message: "7 days to go! Time for final preparations.", tip: "Do a final walkthrough of your facility.", emoji: "7️⃣", category: "action" },
  { day: 7, phase: 5, title: "Week of Truth", message: "This is your week. Stay calm, stay focused, stay confident.", tip: "Review your binder one more time for any gaps.", emoji: "📆", category: "perspective" },
  { day: 6, phase: 5, title: "Environment Check", message: "First impressions matter. How does your environment look?", tip: "Walk through as if seeing your space for the first time.", emoji: "👀", category: "action" },
  { day: 5, phase: 5, title: "5 Days Out", message: "Almost there! Review your contact information and logistics.", tip: "Confirm the audit schedule and auditor contacts.", emoji: "5️⃣", category: "action" },
  { day: 4, phase: 5, title: "Staff Rally", message: "Bring your team together for a final pep talk.", tip: "Thank everyone for their hard work and express confidence.", emoji: "📣", category: "team" },
  { day: 3, phase: 5, title: "Three Days!", message: "Deep breaths. You've prepared for 87 days. You're ready.", tip: "Focus on rest and maintaining a positive mindset.", emoji: "3️⃣", category: "mindset" },
  { day: 2, phase: 5, title: "Day Before Prep", message: "Tomorrow you'll finalize everything. Tonight, get good rest.", tip: "Prepare tomorrow's outfit and materials tonight.", emoji: "🌙", category: "action" },
  
  // Phase 6: Day Before (Day 1)
  { day: 1, phase: 6, title: "The Eve of Success", message: "Tomorrow is the day. You are MORE than ready!", tip: "Do a final binder check, prepare your welcome area, and rest.", emoji: "⭐", category: "action" },
  
  // Phase 7: Visit Day (Day 0)
  { day: 0, phase: 7, title: "Today is the Day!", message: "Welcome the surveyors with confidence. You've done the work!", tip: "Smile, be helpful, and let your preparation shine.", emoji: "☀️", category: "mindset" },
  
  // Phase 8: Post-Visit (Day -1 and beyond)
  { day: -1, phase: 8, title: "You Did It!", message: "The audit is complete. Take a moment to celebrate!", tip: "Thank your team for their incredible effort.", emoji: "🎊", category: "celebration" },
];

/**
 * Get the motivation tip for a specific day countdown
 */
export function getMotivationTip(daysRemaining: number): MotivationTip | null {
  // Try exact match first
  const exactMatch = motivationTips.find(tip => tip.day === daysRemaining);
  if (exactMatch) return exactMatch;

  // Find the closest tip for days not specifically covered
  if (daysRemaining > 90) {
    return motivationTips[0]; // Return day 90 for days beyond 90
  }

  if (daysRemaining < -1) {
    return motivationTips[motivationTips.length - 1]; // Return post-visit for completed visits
  }

  // Find the nearest tip
  const sortedTips = [...motivationTips].sort((a, b) => 
    Math.abs(a.day - daysRemaining) - Math.abs(b.day - daysRemaining)
  );
  
  return sortedTips[0] || null;
}

/**
 * Get all tips for a specific phase
 */
export function getPhaseMotivationTips(phase: number): MotivationTip[] {
  return motivationTips.filter(tip => tip.phase === phase);
}

/**
 * Get a random encouraging message for any day
 */
export function getRandomEncouragement(): string {
  const encouragements = [
    "You're doing amazing work! Keep it up!",
    "Every step forward is progress toward success.",
    "Your dedication to compliance protects the people you serve.",
    "Excellence isn't a destination—it's a journey you're on right now.",
    "The work you're doing matters. Don't forget that.",
    "Small consistent actions create big results.",
    "You've got this. We believe in you!",
    "Progress, not perfection, is the goal.",
    "Your preparation today creates confidence tomorrow.",
    "Leaders prepare. You're preparing. You're leading.",
  ];
  return encouragements[Math.floor(Math.random() * encouragements.length)];
}
