/**
 * Demo data for Leadership Hub / Leader Clarity page
 */

import { subDays, format } from "date-fns";

const today = new Date();

export interface DemoCommitment {
  id: string;
  barrier: string;
  barrierType: string;
  action: string;
  actionType: string;
  reflection: string;
  date: string;
  status: "active" | "completed" | "in_progress";
}

export const demoIWillCommitments: DemoCommitment[] = [
  {
    id: "commit-demo-1",
    barrier: "I keep avoiding the difficult conversation with my team lead about their performance issues. Every time I schedule it, something 'more urgent' comes up.",
    barrierType: "Inaction",
    action: "I intend to have this conversation by Friday at 2pm. I've blocked my calendar and prepared specific examples and a coaching approach.",
    actionType: "Intention",
    reflection: "The conversation went better than expected. Being prepared made all the difference. They were actually relieved to get clear feedback.",
    date: format(subDays(today, 7), "yyyy-MM-dd"),
    status: "completed",
  },
  {
    id: "commit-demo-2",
    barrier: "I don't feel like I have the authority to implement the new documentation system without going through three levels of approval.",
    barrierType: "Authority",
    action: "I will act with integrity by starting a pilot program within my direct scope. I can demonstrate results before requesting broader authority.",
    actionType: "Integrity",
    reflection: "Started the pilot with 2 staff members. Having evidence will make the approval conversation much easier.",
    date: format(subDays(today, 5), "yyyy-MM-dd"),
    status: "in_progress",
  },
  {
    id: "commit-demo-3",
    barrier: "I don't trust that our new hire will be able to handle complex cases. I keep taking over instead of letting them learn.",
    barrierType: "Trust",
    action: "I will leverage our shadowing program. I'll assign them progressively challenging cases with structured check-ins, building their confidence and my trust.",
    actionType: "Leverage",
    reflection: "",
    date: format(subDays(today, 3), "yyyy-MM-dd"),
    status: "active",
  },
  {
    id: "commit-demo-4",
    barrier: "I feel like I need to do everything myself because training someone takes too much time.",
    barrierType: "Cost",
    action: "I am worthy of investing in delegation. Training Sarah on reports this week will save me 5 hours every month going forward.",
    actionType: "Worthiness",
    reflection: "Sarah picked it up faster than I expected. Should have done this months ago.",
    date: format(subDays(today, 14), "yyyy-MM-dd"),
    status: "completed",
  },
  {
    id: "commit-demo-5",
    barrier: "I need better conflict resolution skills but don't know where to start.",
    barrierType: "Need",
    action: "I will commit to learning by reading 'Crucial Conversations' this month and practicing the techniques with my mentor.",
    actionType: "Learning",
    reflection: "",
    date: format(subDays(today, 1), "yyyy-MM-dd"),
    status: "active",
  },
];

export const demoStreakData = {
  currentStreak: 12,
  longestStreak: 23,
  totalCheckIns: 45,
  lastCheckIn: format(subDays(today, 0), "yyyy-MM-dd"),
  weeklyGoal: 5,
  weeklyProgress: 4,
  badges: [
    { name: "First Step", description: "Completed first check-in", earned: true },
    { name: "Week Warrior", description: "7-day streak", earned: true },
    { name: "Consistent Leader", description: "30-day streak", earned: false },
    { name: "Transformation Champion", description: "50 total check-ins", earned: false },
  ],
};

export const demoMonthlyGoals = [
  {
    id: "goal-1",
    title: "Complete leadership training module",
    progress: 75,
    target: 100,
    dueDate: format(subDays(today, -14), "yyyy-MM-dd"),
    status: "on_track" as const,
  },
  {
    id: "goal-2",
    title: "Conduct 1:1s with all direct reports",
    progress: 6,
    target: 8,
    dueDate: format(subDays(today, -7), "yyyy-MM-dd"),
    status: "on_track" as const,
  },
  {
    id: "goal-3",
    title: "Implement new documentation process",
    progress: 40,
    target: 100,
    dueDate: format(subDays(today, -21), "yyyy-MM-dd"),
    status: "at_risk" as const,
  },
];

export const demoTransformationMetrics = {
  totalBarriersIdentified: 23,
  totalActionsCommitted: 21,
  totalReflectionsCompleted: 18,
  completionRate: 78,
  averageTimeToComplete: "4.2 days",
  topBarrierTypes: [
    { type: "Inaction", count: 8 },
    { type: "Trust", count: 6 },
    { type: "Authority", count: 4 },
    { type: "Need", count: 3 },
    { type: "Cost", count: 2 },
  ],
};
