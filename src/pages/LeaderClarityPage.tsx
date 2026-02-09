import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { FAQSchema } from "@/components/seo/StructuredData";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "@/hooks/use-toast";
import { IWillTracker } from "@/components/IWillTracker";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { TextToSpeech } from "@/components/TextToSpeech";
import { AccountabilityPartners } from "@/components/AccountabilityPartners";
import { GuidedBreathingTimer } from "@/components/GuidedBreathingTimer";
import { GuidedMeditation } from "@/components/GuidedMeditation";
import { WellnessStreakTracker } from "@/components/WellnessStreakTracker";
import { InteractiveHighlight } from "@/components/InteractiveHighlight";
import { getTourConfigForRoute } from "@/config/pageTourTargets";
import { LeadershipAnalyticsCharts } from "@/components/LeadershipAnalyticsCharts";
import { JournalPDFExportLeader } from "@/components/JournalPDFExportLeader";
import { SelfCareStreakCalendar } from "@/components/SelfCareStreakCalendar";
import { MonthlyGoalTracker, MonthlyGoal } from "@/components/MonthlyGoalTracker";
import { PDF_BRANDING } from "@/lib/pdfBranding";
import fdcLogo from "@/assets/fdc-logo.png";
import {
  Heart,
  Brain,
  Target,
  Coffee,
  Sun,
  Moon,
  FlaskConical,
  Sparkles,
  CheckCircle2,
  Clock,
  TrendingUp,
  Lightbulb,
  Shield,
  Users,
  Calendar,
  ArrowRight,
  ArrowLeft,
  Save,
  Mic,
  ChevronDown,
  ChevronUp,
  FileDown,
  Loader2,
  BookOpen,
  Volume2,
  Bell,
  BarChart3,
  Mail,
  Flag,
  Trophy,
  Send,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataIndicator } from "@/components/DemoDataBadge";

interface ClarityEntry {
  id: string;
  date: string;
  energyLevel: number;
  clarityScore: number;
  priorities: string[];
  gratitude: string;
  challenges: string;
  wins: string;
  selfCareAction: string;
  reflection: string;
}

interface LeaderProfile {
  role: string;
  focusAreas: string[];
  weeklyCheckInDay: string;
}

const selfCareCategories = [
  {
    id: "physical",
    label: "Physical Wellness",
    icon: Heart,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    tips: [
      "Take a 10-minute walk between meetings",
      "Stay hydrated - keep water at your desk",
      "Practice deep breathing exercises",
      "Stretch every hour",
    ],
    examples: [
      { title: "Morning Energizer", duration: "5 min", description: "Start your day with 10 jumping jacks, 10 arm circles, and 5 deep breaths to wake up your body and mind." },
      { title: "Desk Stretch Routine", duration: "3 min", description: "Roll your shoulders back 10 times, stretch your neck side to side, and extend your arms overhead for a full body reset." },
      { title: "Walking Meeting", duration: "15 min", description: "Take your next one-on-one outside. Walking increases creativity and reduces tension during difficult conversations." },
    ],
  },
  {
    id: "mental",
    label: "Mental Clarity",
    icon: Brain,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    tips: [
      "Block 30 min for strategic thinking daily",
      "Limit decision fatigue - batch similar tasks",
      "Take breaks between high-stakes decisions",
      "Journal your thoughts weekly",
    ],
    examples: [
      { title: "Brain Dump Session", duration: "10 min", description: "Write everything on your mind without filtering. Then categorize into: Act Now, Schedule Later, Delegate, or Release." },
      { title: "Focus Block", duration: "25 min", description: "Use the Pomodoro technique: 25 minutes of focused work, then a 5-minute break. Repeat 4 times." },
      { title: "Decision Clarity Framework", duration: "5 min", description: "For any decision, ask: What's the worst that could happen? What's the best? What's most likely? Then decide." },
    ],
  },
  {
    id: "emotional",
    label: "Emotional Balance",
    icon: Sun,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    tips: [
      "Celebrate small wins with your team",
      "Practice gratitude - name 3 things daily",
      "Connect with a peer or mentor",
      "Acknowledge difficult emotions, don't suppress them",
    ],
    examples: [
      { title: "Gratitude Reflection", duration: "3 min", description: "Name 3 specific things you're grateful for today. Be detailed: 'I'm grateful for Sarah's help with the report' not just 'grateful for my team.'" },
      { title: "Emotion Check-In", duration: "2 min", description: "Pause and name what you're feeling. Say it aloud: 'I'm feeling anxious about the deadline.' Naming emotions reduces their intensity." },
      { title: "Win Celebration", duration: "5 min", description: "Write down one thing that went well today, no matter how small. Share it with someone who cares about your success." },
    ],
  },
  {
    id: "boundaries",
    label: "Healthy Boundaries",
    icon: Shield,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    tips: [
      "Set clear 'off hours' and honor them",
      "Delegate tasks that others can handle",
      "Learn to say no to non-essential requests",
      "Protect your calendar for focused work",
    ],
    examples: [
      { title: "No Scripts", duration: "1 min", description: "Practice saying: 'I can't commit to that right now, but I can help with X instead.' Or: 'Let me check my priorities and get back to you.'" },
      { title: "Calendar Audit", duration: "10 min", description: "Review this week's calendar. Cancel or delegate one meeting that doesn't require your presence. Protect that time for deep work." },
      { title: "End-of-Day Ritual", duration: "5 min", description: "At 5 PM, write tomorrow's top 3 priorities. Close your laptop. Your evening self will thank your work self." },
    ],
  },
];

const quickResetActions = [
  { 
    label: "Deep Breaths", 
    desc: "5 slow breaths", 
    icon: "🌬️", 
    instruction: "Breathe in for 4 counts, hold for 4, exhale for 6. Repeat 5 times. This activates your parasympathetic nervous system.",
    scienceNote: {
      title: "Why This Works: The Parasympathetic Nervous System",
      content: "Your parasympathetic nervous system is your body's 'rest and digest' mode. When activated, it slows your heart rate, lowers blood pressure, and reduces cortisol (stress hormone) levels. The extended exhale (6 counts) is key—it stimulates the vagus nerve, which signals your brain to shift from 'fight or flight' to calm. Benefits include: reduced anxiety, improved focus, better decision-making, enhanced immune function, and faster recovery from stress. Just 5 breath cycles can measurably lower your stress response.",
    }
  },
  { label: "Stretch Break", desc: "Stand & stretch", icon: "🧘", instruction: "Stand up, reach your arms overhead, then touch your toes. Roll your shoulders back 5 times. Shake out your hands. Movement releases tension stored in your muscles and increases blood flow to your brain." },
  { label: "Gratitude Pause", desc: "Name 3 good things", icon: "✨", instruction: "Close your eyes and mentally list 3 things you're grateful for right now. Feel the warmth of each one. Gratitude activates the prefrontal cortex and releases dopamine and serotonin." },
  { label: "Walk & Talk", desc: "Brief walk outside", icon: "🚶", instruction: "Step outside for just 2 minutes. Feel the air, notice the sky. This micro-break resets your nervous system. Natural light exposure also helps regulate cortisol and melatonin." },
  { label: "Hydrate", desc: "Drink a full glass", icon: "💧", instruction: "Drink a full glass of water slowly. Dehydration causes fatigue and brain fog. Even mild dehydration (1-2%) can impair cognitive function. Your body will thank you." },
  { label: "Music Moment", desc: "1 uplifting song", icon: "🎵", instruction: "Put on one song that energizes you. Let yourself feel it. Music releases dopamine and shifts your mood instantly. It can also synchronize brain waves, improving focus and emotional regulation." },
  { label: "Quick Journal", desc: "Write 3 sentences", icon: "📝", instruction: "Write: What I'm feeling. What I need. What I'm grateful for. Three sentences can create massive clarity. Writing engages the analytical brain and helps process emotions.", linkToJournal: true },
  { label: "Connect", desc: "Text someone", icon: "💬", instruction: "Send a quick text to someone you appreciate. 'Thinking of you' or 'Thanks for being you.' Social connection releases oxytocin, which reduces stress and builds resilience." },
];

const leadershipAffirmations = [
  "I lead with clarity and compassion.",
  "My well-being enables me to serve others better.",
  "I am capable of handling today's challenges.",
  "Progress, not perfection, is my goal.",
  "I empower my team by taking care of myself first.",
  "Every challenge is an opportunity to grow.",
  "I am enough. I do enough. I have enough.",
  "My leadership matters and makes a difference.",
];

// I CAN'T Framework - Identifying Barriers to Action
const icantFramework = {
  title: "I CAN'T™ Barrier Assessment",
  description: "Identify the hidden barriers that hold you back from taking action. These are the negative forces to overcome.",
  steps: [
    {
      letter: "I",
      word: "Inaction",
      prompt: "What am I avoiding or procrastinating on? What action am I not taking?",
      example: "I'm avoiding having a difficult conversation with an underperforming staff member.",
      color: "from-red-500 to-red-600",
    },
    {
      letter: "C",
      word: "Cost",
      prompt: "What is the perceived cost (time, money, energy, reputation) holding me back?",
      example: "I'm worried it will take too much time and create conflict on the team.",
      color: "from-orange-500 to-orange-600",
    },
    {
      letter: "A",
      word: "Authority",
      prompt: "Do I feel I have the authority or permission to act? Who am I waiting on?",
      example: "I feel like I need approval from leadership before making this decision.",
      color: "from-yellow-500 to-yellow-600",
    },
    {
      letter: "N",
      word: "Need",
      prompt: "What need is not being met? What resource or support am I lacking?",
      example: "I need more training on how to have difficult performance conversations.",
      color: "from-blue-500 to-blue-600",
    },
    {
      letter: "T",
      word: "Trust",
      prompt: "Who or what am I not trusting? Myself? My team? The process?",
      example: "I don't trust that the staff member will respond positively to feedback.",
      color: "from-purple-500 to-purple-600",
    },
  ],
};

// I WILL Framework - Action-Oriented Leadership
const iwillFramework = {
  title: "I WILL™ Action Framework",
  description: "Turn intentions into committed actions for leadership excellence",
  steps: [
    {
      letter: "I",
      word: "Intention",
      prompt: "What specific outcome do I want to achieve? Be clear and purposeful.",
      example: "I intend to create a culture of open communication where team members feel safe to share concerns.",
      icon: Target,
      color: "from-blue-500 to-blue-600",
    },
    {
      letter: "W",
      word: "Worthiness",
      prompt: "Am I worth this investment? Why do I deserve this success?",
      example: "I am worthy of being an effective leader. My team deserves a leader who shows up fully.",
      icon: Heart,
      color: "from-pink-500 to-rose-600",
    },
    {
      letter: "I",
      word: "Integrity",
      prompt: "Does this align with my values? Am I being honest with myself and others?",
      example: "This action aligns with my core value of transparency. I will lead by example.",
      icon: Shield,
      color: "from-green-500 to-emerald-600",
    },
    {
      letter: "L",
      word: "Learning",
      prompt: "What do I need to learn? What skills or knowledge will help me grow?",
      example: "I need to learn active listening techniques and practice giving constructive feedback.",
      icon: Brain,
      color: "from-purple-500 to-violet-600",
    },
    {
      letter: "L",
      word: "Leverage",
      prompt: "What resources, relationships, or strengths can I leverage to succeed?",
      example: "I can leverage my mentor's experience, my team's trust, and the training resources available.",
      icon: Sparkles,
      color: "from-amber-500 to-orange-600",
    },
  ],
};

// Bridge Framework - Connecting Barriers to Actions
const barrierToBridge = [
  {
    barrier: {
      letter: "I",
      word: "Inaction",
      description: "What am I avoiding?",
    },
    bridge: "→",
    action: {
      letter: "I",
      word: "Intention",
      description: "Set a clear, purposeful intention",
      prompt: "Convert your avoidance into a clear intention: 'I intend to [specific action] because [purpose]'",
    },
    color: "from-red-500 to-blue-500",
  },
  {
    barrier: {
      letter: "C",
      word: "Cost",
      description: "What's the perceived cost?",
    },
    bridge: "→",
    action: {
      letter: "W",
      word: "Worthiness",
      description: "Affirm your worth and value",
      prompt: "Remind yourself: You are worthy of investing in your growth. What's the cost of NOT believing in yourself?",
    },
    color: "from-orange-500 to-pink-500",
  },
  {
    barrier: {
      letter: "A",
      word: "Authority",
      description: "Do I have permission?",
    },
    bridge: "→",
    action: {
      letter: "I",
      word: "Integrity",
      description: "Act in alignment with your values",
      prompt: "What does integrity look like here? What can you do that aligns with your core values?",
    },
    color: "from-yellow-500 to-green-500",
  },
  {
    barrier: {
      letter: "N",
      word: "Need",
      description: "What resource am I lacking?",
    },
    bridge: "→",
    action: {
      letter: "L",
      word: "Learning",
      description: "Commit to growth and learning",
      prompt: "What do you need to learn? Who can teach you? Growth starts with curiosity.",
    },
    color: "from-blue-500 to-purple-500",
  },
  {
    barrier: {
      letter: "T",
      word: "Trust",
      description: "What am I not trusting?",
    },
    bridge: "→",
    action: {
      letter: "L",
      word: "Leverage",
      description: "Use your strengths and resources",
      prompt: "What strengths, relationships, or resources can you leverage to build trust and take action?",
    },
    color: "from-purple-500 to-amber-500",
  },
];

export default function LeaderClarityPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isDemoMode, demoDataCleared } = useDemo();
  const [entries, setEntries] = useLocalStorage<ClarityEntry[]>("leaderClarityEntries", []);
  const [profile, setProfile] = useLocalStorage<LeaderProfile>("leaderProfile", {
    role: "",
    focusAreas: [],
    weeklyCheckInDay: "Monday",
  });
  
  // Transformation Journal state
  interface JournalEntry {
    id: string;
    date: string;
    barrier: string;
    barrierType: string;
    action: string;
    actionType: string;
    reflection: string;
  }

  // Demo journal entries
  const demoJournalEntries: JournalEntry[] = [
    {
      id: "demo-1",
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      barrier: "I keep avoiding the difficult conversation with my team lead about their performance issues. Every time I schedule it, something 'more urgent' comes up.",
      barrierType: "Inaction",
      action: "I intend to have this conversation by Friday at 2pm. I've blocked my calendar and prepared specific examples and a coaching approach.",
      actionType: "Intention",
      reflection: "The conversation went better than expected. Being prepared made all the difference. They were actually relieved to get clear feedback.",
    },
    {
      id: "demo-2",
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      barrier: "I don't feel like I have the authority to implement the new documentation system without going through three levels of approval.",
      barrierType: "Authority",
      action: "I will act with integrity by starting a pilot program within my direct scope. I can demonstrate results before requesting broader authority.",
      actionType: "Integrity",
      reflection: "Started the pilot with 2 staff members. Having evidence will make the approval conversation much easier.",
    },
    {
      id: "demo-3",
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      barrier: "I don't trust that our new hire will be able to handle complex cases. I keep taking over instead of letting them learn.",
      barrierType: "Trust",
      action: "I will leverage our shadowing program. I'll assign them progressively challenging cases with structured check-ins, building their confidence and my trust.",
      actionType: "Leverage",
      reflection: "They surprised me today. Handled a challenging situation with more skill than I expected. Need to remember my own learning curve.",
    },
    {
      id: "demo-4",
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      barrier: "I need more training on the new DODD regulations but I don't have time to attend the full certification course.",
      barrierType: "Need",
      action: "I will commit to learning by watching one 15-minute training video each morning before my day starts. Small consistent steps.",
      actionType: "Learning",
      reflection: "Three days in and I've already learned something that changed how we do ISP reviews. Consistency over intensity.",
    },
  ];

  const [journalEntries, setJournalEntries] = useLocalStorage<JournalEntry[]>("transformationJournal", demoJournalEntries);
  const [newJournalEntry, setNewJournalEntry] = useState({
    barrier: "",
    barrierType: "Inaction",
    action: "",
    actionType: "Intention",
    reflection: "",
  });

  // Demo Self-Care entries
  const demoSelfCareEntries: ClarityEntry[] = [
    {
      id: "demo-sc-1",
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      energyLevel: 7,
      clarityScore: 8,
      priorities: ["Complete quarterly compliance review", "One-on-one with new supervisor", "Submit training reimbursement"],
      gratitude: "Grateful for my supportive team who covered for me during my training. Also grateful for the quiet morning to catch up on emails.",
      challenges: "Feeling overwhelmed by the upcoming audit. Need to delegate more effectively.",
      wins: "Successfully implemented the new incident reporting workflow. Team adapted faster than expected!",
      selfCareAction: "Took a 20-minute walk at lunch. Made a huge difference in my afternoon focus.",
      reflection: "I notice I'm most productive when I start my day with the hardest task. Need to protect my morning time better.",
    },
    {
      id: "demo-sc-2",
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      energyLevel: 5,
      clarityScore: 6,
      priorities: ["Staff meeting preparation", "Review policy updates", "Call with county coordinator"],
      gratitude: "Grateful for my mentor's advice yesterday. Her perspective helped me see the situation differently.",
      challenges: "Struggling to balance administrative tasks with supporting direct care staff. Feeling pulled in too many directions.",
      wins: "Got positive feedback from a family member about our team's communication. Small moments matter.",
      selfCareAction: "Used the 4-4-6 breathing technique before a difficult meeting. It really helped me stay calm.",
      reflection: "When I'm tired, I make worse decisions. Need to be more intentional about rest.",
    },
    {
      id: "demo-sc-3",
      date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      energyLevel: 8,
      clarityScore: 9,
      priorities: ["Finalize training schedule", "Budget review with finance", "Recognition for team achievements"],
      gratitude: "Grateful for a full night's sleep! Also grateful for the progress we've made this quarter.",
      challenges: "Need to have a difficult conversation about attendance. Putting it off is making it worse.",
      wins: "Our compliance score improved by 15% this quarter. The whole team contributed to this success.",
      selfCareAction: "Started the day with 10 minutes of journaling. Set a clear intention for how I wanted to show up as a leader.",
      reflection: "Good days often start with intentional mornings. The extra 10 minutes of preparation pays off exponentially.",
    },
  ];

  const loadDemoJournalData = () => {
    setJournalEntries(demoJournalEntries);
    toast({ title: "Demo Data Loaded", description: "Sample transformation journal entries have been added." });
  };

  const clearJournalData = () => {
    setJournalEntries([]);
    toast({ title: "Journal Cleared", description: "All journal entries have been removed." });
  };

  const loadDemoSelfCareData = () => {
    setEntries(demoSelfCareEntries);
    toast({ title: "Demo Data Loaded", description: "Sample self-care check-in entries have been added." });
  };

  const clearSelfCareData = () => {
    setEntries([]);
    toast({ title: "History Cleared", description: "All check-in entries have been removed." });
  };
  
  // Demo data for I CAN'T - realistic compliance scenarios
  const demoIcantResponses: Record<string, string> = {
    Inaction: "I've been avoiding updating our medication administration documentation system. It's been on my to-do list for 3 months, but I keep putting it off because it feels overwhelming. Every time I think about starting, I find something else that seems more urgent.",
    Cost: "I'm worried that implementing a new documentation system will cost too much staff training time. We're already stretched thin with direct care responsibilities, and I can't afford to pull people away. The budget for training materials also concerns me.",
    Authority: "I feel like I need board approval to make major system changes, even though this falls within my operational scope. I keep waiting for the next board meeting instead of acting. I'm also unsure if I have the authority to allocate staff time for training.",
    Need: "I need a clear step-by-step implementation plan and someone who has done this before to guide us. We don't have internal IT expertise for this kind of change. I also need buy-in from key staff members before proceeding.",
    Trust: "I don't trust that my team will embrace the change. Past attempts at new systems have been met with resistance, and I'm not confident I can get buy-in this time. I also don't fully trust the new system will actually improve our compliance.",
  };

  // I CAN'T Responses state - pre-populated with demo data
  const [icantResponses, setIcantResponses] = useLocalStorage<Record<string, string>>("icantResponses", demoIcantResponses);

  const loadDemoIcantData = () => {
    setIcantResponses(demoIcantResponses);
    toast({ title: "Demo Data Loaded", description: "Sample I CAN'T responses have been added." });
  };

  const clearIcantData = () => {
    setIcantResponses({
      Inaction: "",
      Cost: "",
      Authority: "",
      Need: "",
      Trust: "",
    });
    toast({ title: "Data Cleared", description: "I CAN'T responses have been cleared." });
  };

  // Monthly Goals state
  interface MonthlyGoal {
    id: string;
    month: string;
    targetTransformations: number;
    targetReflections: number;
    focusBarrier: string;
    notes: string;
    createdAt: string;
  }
  const [monthlyGoals, setMonthlyGoals] = useLocalStorage<MonthlyGoal[]>("monthlyTransformationGoals", []);
  const [newGoal, setNewGoal] = useState({
    targetTransformations: 8,
    targetReflections: 4,
    focusBarrier: "Inaction",
    notes: "",
  });
  
  // Weekly Journal Reminders state
  interface JournalReminderSettings {
    enabled: boolean;
    dayOfWeek: string;
    reminderTime: string;
    lastReminderSent: string | null;
    emailEnabled: boolean;
  }
  const [journalReminders, setJournalReminders] = useLocalStorage<JournalReminderSettings>("journalReminderSettings", {
    enabled: false,
    dayOfWeek: "Sunday",
    reminderTime: "09:00",
    lastReminderSent: null,
    emailEnabled: false,
  });
  const [sendingEmail, setSendingEmail] = useState(false);
  
  // Self-care card expansion state
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [selectedQuickReset, setSelectedQuickReset] = useState<number | null>(null);
  const [generatingBridgePDF, setGeneratingBridgePDF] = useState(false);
  const [activeTab, setActiveTab] = useState("checkin");

  // Demo data for Bridge tab responses
  const demoBridgeResponses: Record<string, { barrier: string; action: string }> = {
    "Inaction-Intention": {
      barrier: "I've been avoiding restructuring our staff scheduling system. Every week I say I'll start, but I keep finding excuses to delay.",
      action: "I intend to create a first draft of the new schedule template by this Friday. I've blocked 2 hours on Thursday morning to focus solely on this task without interruptions."
    },
    "Cost-Worthiness": {
      barrier: "I think investing in leadership coaching for myself is too expensive and the organization can't afford it right now.",
      action: "I am worthy of professional development that makes me a better leader. The cost of my growth is an investment in my team's success. I deserve to learn and improve."
    },
    "Authority-Integrity": {
      barrier: "I feel like I need everyone's approval before making changes to our quality assurance processes.",
      action: "I will act with integrity by starting with changes that fall clearly within my authority. I can pilot the new documentation format with my team first, staying true to my values of continuous improvement."
    },
    "Need-Learning": {
      barrier: "I need more expertise in trauma-informed care to better support our clients, but I don't know where to start.",
      action: "I will commit to learning by completing one online module per week on trauma-informed approaches. I've already identified three free courses and will start with the SAMHSA training this Monday."
    },
    "Trust-Leverage": {
      barrier: "I don't trust that our new hires will maintain quality standards without constant supervision.",
      action: "I will leverage our mentorship program by pairing each new hire with an experienced staff member. I'll also create clear quality checklists that build accountability while demonstrating trust in their capabilities."
    }
  };

  const [bridgeResponses, setBridgeResponses] = useLocalStorage<Record<string, { barrier: string; action: string }>>("bridgeResponses", demoBridgeResponses);

  const loadDemoBridgeData = () => {
    setBridgeResponses(demoBridgeResponses);
    toast({ title: "Demo Data Loaded", description: "Sample bridge transformations have been added." });
  };

  const clearBridgeData = () => {
    setBridgeResponses({});
    toast({ title: "Bridge Data Cleared", description: "All bridge responses have been removed." });
  };

  // Load ALL demo data at once
  const loadAllDemoData = () => {
    setJournalEntries(demoJournalEntries);
    setEntries(demoSelfCareEntries);
    setIcantResponses(demoIcantResponses);
    setBridgeResponses(demoBridgeResponses);
    toast({ 
      title: "All Demo Data Loaded", 
      description: "Sample data has been added across all tabs: Journal, Self-Care, I CAN'T, and Bridge." 
    });
  };

  // Clear ALL data at once
  const clearAllData = () => {
    setJournalEntries([]);
    setEntries([]);
    setIcantResponses({
      Inaction: "",
      Cost: "",
      Authority: "",
      Need: "",
      Trust: "",
    });
    setBridgeResponses({});
    toast({ 
      title: "All Data Cleared", 
      description: "All leader clarity and self-care data has been removed." 
    });
  };

  // Auto-load demo data when demo mode is enabled and not cleared
  useEffect(() => {
    if (isDemoMode && !demoDataCleared) {
      // Check if data is already loaded to avoid re-loading
      const hasJournalData = journalEntries.length > 0;
      const hasSelfCareData = entries.length > 0;
      const hasIcantData = Object.values(icantResponses).some(v => v && v.trim().length > 0);
      const hasBridgeData = Object.keys(bridgeResponses).length > 0;
      
      // If no data exists, load demo data
      if (!hasJournalData && !hasSelfCareData && !hasIcantData && !hasBridgeData) {
        setJournalEntries(demoJournalEntries);
        setEntries(demoSelfCareEntries);
        setIcantResponses(demoIcantResponses);
        setBridgeResponses(demoBridgeResponses);
      }
    }
  }, [isDemoMode, demoDataCleared]);

  const updateBridgeResponse = (key: string, field: "barrier" | "action", value: string) => {
    setBridgeResponses(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value
      }
    }));
  };

  // Calculate transformation progress data
  const getProgressData = () => {
    const last4Weeks: { week: string; barriers: number; actions: number }[] = [];
    const now = new Date();
    
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - (i * 7 + now.getDay()));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      const weekEntries = journalEntries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= weekStart && entryDate <= weekEnd;
      });
      
      last4Weeks.push({
        week: `Week ${4 - i}`,
        barriers: weekEntries.length,
        actions: weekEntries.filter(e => e.action.trim()).length,
      });
    }
    
    return last4Weeks;
  };

  const getBarrierTypeCounts = () => {
    const counts: Record<string, number> = {
      Inaction: 0,
      Cost: 0,
      Authority: 0,
      Need: 0,
      Trust: 0,
    };
    
    journalEntries.forEach(entry => {
      if (counts[entry.barrierType] !== undefined) {
        counts[entry.barrierType]++;
      }
    });
    
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  };

  // Get current month's goal progress
  const getCurrentMonthGoal = () => {
    const currentMonth = format(new Date(), "yyyy-MM");
    return monthlyGoals.find(g => g.month === currentMonth);
  };

  const getCurrentMonthProgress = () => {
    const currentMonth = format(new Date(), "yyyy-MM");
    const monthEntries = journalEntries.filter(e => e.date.startsWith(currentMonth));
    return {
      transformations: monthEntries.length,
      reflections: monthEntries.filter(e => e.reflection?.trim()).length,
    };
  };

  // Save monthly goal
  const saveMonthlyGoal = () => {
    const currentMonth = format(new Date(), "yyyy-MM");
    const existingIndex = monthlyGoals.findIndex(g => g.month === currentMonth);
    
    const goal: MonthlyGoal = {
      id: existingIndex >= 0 ? monthlyGoals[existingIndex].id : crypto.randomUUID(),
      month: currentMonth,
      targetTransformations: newGoal.targetTransformations,
      targetReflections: newGoal.targetReflections,
      focusBarrier: newGoal.focusBarrier,
      notes: newGoal.notes,
      createdAt: existingIndex >= 0 ? monthlyGoals[existingIndex].createdAt : new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      const updated = [...monthlyGoals];
      updated[existingIndex] = goal;
      setMonthlyGoals(updated);
    } else {
      setMonthlyGoals([goal, ...monthlyGoals]);
    }

    toast({
      title: "Goal Saved",
      description: `Your ${format(new Date(), "MMMM yyyy")} transformation goal has been set!`,
    });
  };

  // Send journal reminder email
  const sendJournalReminderEmail = async () => {
    if (!user?.email) {
      toast({
        title: "Email Required",
        description: "Please log in to receive email reminders.",
        variant: "destructive",
      });
      return;
    }

    setSendingEmail(true);
    try {
      const { error } = await supabase.functions.invoke("journal-reminder", {
        body: {
          email: user.email,
          userName: user.user_metadata?.name || "Leader",
          reminderDay: journalReminders.dayOfWeek,
        },
      });

      if (error) throw error;

      setJournalReminders({
        ...journalReminders,
        lastReminderSent: new Date().toISOString(),
      });

      toast({
        title: "Test Email Sent",
        description: "Check your inbox for the journal reminder email.",
      });
    } catch (error) {
      console.error("Error sending email:", error);
      toast({
        title: "Error",
        description: "Failed to send email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSendingEmail(false);
    }
  };

  const toggleJournalReminders = () => {
    const newEnabled = !journalReminders.enabled;
    setJournalReminders({ ...journalReminders, enabled: newEnabled });
    toast({
      title: newEnabled ? "Reminders Enabled" : "Reminders Disabled",
      description: newEnabled 
        ? `You'll be reminded to journal every ${journalReminders.dayOfWeek} at ${journalReminders.reminderTime}`
        : "Weekly journal reminders have been turned off",
    });
  };

  // Update I CAN'T response
  const updateIcantResponse = (word: string, value: string) => {
    setIcantResponses(prev => ({ ...prev, [word]: value }));
  };
  
  const [currentEntry, setCurrentEntry] = useState<Partial<ClarityEntry>>({
    energyLevel: 5,
    clarityScore: 5,
    priorities: [],
    gratitude: "",
    challenges: "",
    wins: "",
    selfCareAction: "",
    reflection: "",
  });
  
  const [newPriority, setNewPriority] = useState("");
  const [todayAffirmation] = useState(
    leadershipAffirmations[Math.floor(Math.random() * leadershipAffirmations.length)]
  );

  const handleSaveEntry = () => {
    const entry: ClarityEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      energyLevel: currentEntry.energyLevel || 5,
      clarityScore: currentEntry.clarityScore || 5,
      priorities: currentEntry.priorities || [],
      gratitude: currentEntry.gratitude || "",
      challenges: currentEntry.challenges || "",
      wins: currentEntry.wins || "",
      selfCareAction: currentEntry.selfCareAction || "",
      reflection: currentEntry.reflection || "",
    };

    setEntries([entry, ...entries]);
    setCurrentEntry({
      energyLevel: 5,
      clarityScore: 5,
      priorities: [],
      gratitude: "",
      challenges: "",
      wins: "",
      selfCareAction: "",
      reflection: "",
    });

    toast({
      title: "Clarity Check-In Saved",
      description: "Your reflection has been recorded. Keep leading with intention!",
    });
  };

  const addPriority = () => {
    if (newPriority.trim() && (currentEntry.priorities?.length || 0) < 3) {
      setCurrentEntry({
        ...currentEntry,
        priorities: [...(currentEntry.priorities || []), newPriority.trim()],
      });
      setNewPriority("");
    }
  };

  const removePriority = (index: number) => {
    const updated = [...(currentEntry.priorities || [])];
    updated.splice(index, 1);
    setCurrentEntry({ ...currentEntry, priorities: updated });
  };

  // Toggle self-care card expansion
  const toggleCardExpansion = (cardId: string) => {
    setExpandedCards(prev => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  // Save transformation journal entry
  const saveJournalEntry = () => {
    if (!newJournalEntry.barrier.trim() || !newJournalEntry.action.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in both the barrier and action fields.",
        variant: "destructive",
      });
      return;
    }

    const entry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      ...newJournalEntry,
    };

    setJournalEntries([entry, ...journalEntries]);
    setNewJournalEntry({
      barrier: "",
      barrierType: "Inaction",
      action: "",
      actionType: "Intent",
      reflection: "",
    });

    toast({
      title: "Transformation Saved",
      description: "Your barrier-to-action transformation has been recorded!",
    });
  };

  // Generate Bridge PDF
  const handleBridgePDFExport = async () => {
    setGeneratingBridgePDF(true);
    try {
      const date = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Bridge Framework - Barrier to Action</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', Tahoma, sans-serif; line-height: 1.6; color: #1f2937; padding: 40px; max-width: 800px; margin: 0 auto; }
            .pdf-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 15px; border-bottom: 3px solid ${PDF_BRANDING.primaryColor}; margin-bottom: 25px; }
            .header-left { display: flex; align-items: center; gap: 12px; }
            .logo { width: 45px; height: auto; }
            .company-info h1 { font-size: 12pt; color: ${PDF_BRANDING.primaryColor}; font-weight: 700; margin: 0; }
            .company-info p { font-size: 9pt; color: ${PDF_BRANDING.accentColor}; font-weight: 600; margin: 0; }
            .title-section { background: linear-gradient(135deg, #ef4444, #8b5cf6, #22c55e); color: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; text-align: center; }
            .title-section h2 { font-size: 28px; margin-bottom: 8px; }
            .bridge-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 20px; page-break-inside: avoid; }
            .bridge-row { display: flex; align-items: center; gap: 20px; margin-bottom: 15px; }
            .barrier-box, .action-box { flex: 1; padding: 15px; border-radius: 8px; }
            .barrier-box { background: linear-gradient(135deg, #fef2f2, #fff); border-left: 4px solid #ef4444; }
            .action-box { background: linear-gradient(135deg, #f0fdf4, #fff); border-left: 4px solid #22c55e; }
            .letter { display: inline-block; width: 30px; height: 30px; border-radius: 6px; text-align: center; line-height: 30px; font-weight: bold; color: white; margin-right: 10px; }
            .letter-barrier { background: linear-gradient(135deg, #ef4444, #dc2626); }
            .letter-action { background: linear-gradient(135deg, #22c55e, #16a34a); }
            .word { font-weight: 600; color: #1f2937; }
            .description { font-size: 12px; color: #6b7280; margin-top: 4px; }
            .arrow { font-size: 24px; color: #8b5cf6; font-weight: bold; }
            .prompt { background: #f3f4f6; padding: 12px; border-radius: 6px; font-size: 13px; color: #4b5563; }
            .prompt-label { font-weight: 600; color: ${PDF_BRANDING.primaryColor}; }
            .journal-section { margin-top: 30px; }
            .journal-entry { background: #fefce8; border: 1px solid #fde047; border-radius: 8px; padding: 15px; margin-bottom: 15px; }
            .pdf-footer { margin-top: 30px; padding-top: 15px; border-top: 2px solid ${PDF_BRANDING.primaryColor}; display: flex; justify-content: space-between; font-size: 9pt; color: #666; }
            @media print { body { padding: 20px; } .bridge-item { break-inside: avoid; } }
          </style>
        </head>
        <body>
          <div class="pdf-header">
            <div class="header-left">
              <img src="${fdcLogo}" class="logo" alt="FDC Logo" />
              <div class="company-info">
                <h1>${PDF_BRANDING.companyName}</h1>
                <p>${PDF_BRANDING.appName}</p>
              </div>
            </div>
          </div>

          <div class="title-section">
            <h2>Bridge: From Barrier to Action</h2>
            <p>Transform your I CAN'T barriers into I WILL actions</p>
          </div>

          ${barrierToBridge.map(item => `
            <div class="bridge-item">
              <div class="bridge-row">
                <div class="barrier-box">
                  <span class="letter letter-barrier">${item.barrier.letter}</span>
                  <span class="word">${item.barrier.word}</span>
                  <p class="description">${item.barrier.description}</p>
                  ${bridgeResponses[`${item.barrier.word}-${item.action.word}`]?.barrier ? `
                    <div style="margin-top: 12px; padding: 10px; background: #fff; border-radius: 6px; border: 1px solid #fecaca;">
                      <p style="font-size: 11px; color: #991b1b; font-weight: 600; margin-bottom: 4px;">MY BARRIER:</p>
                      <p style="font-size: 12px; color: #1f2937;">${bridgeResponses[`${item.barrier.word}-${item.action.word}`].barrier}</p>
                    </div>
                  ` : ''}
                </div>
                <span class="arrow">→</span>
                <div class="action-box">
                  <span class="letter letter-action">${item.action.letter}</span>
                  <span class="word">${item.action.word}</span>
                  <p class="description">${item.action.description}</p>
                  ${bridgeResponses[`${item.barrier.word}-${item.action.word}`]?.action ? `
                    <div style="margin-top: 12px; padding: 10px; background: #fff; border-radius: 6px; border: 1px solid #bbf7d0;">
                      <p style="font-size: 11px; color: #166534; font-weight: 600; margin-bottom: 4px;">MY ACTION:</p>
                      <p style="font-size: 12px; color: #1f2937;">${bridgeResponses[`${item.barrier.word}-${item.action.word}`].action}</p>
                    </div>
                  ` : ''}
                </div>
              </div>
              <div class="prompt">
                <span class="prompt-label">Bridge Prompt: </span>${item.action.prompt}
              </div>
            </div>
          `).join('')}

          ${journalEntries.length > 0 ? `
            <div class="journal-section">
              <h3 style="margin-bottom: 15px; color: ${PDF_BRANDING.primaryColor};">My Transformation Journal</h3>
              ${journalEntries.slice(0, 5).map(entry => `
                <div class="journal-entry">
                  <p><strong>Barrier (${entry.barrierType}):</strong> ${entry.barrier}</p>
                  <p><strong>Action (${entry.actionType}):</strong> ${entry.action}</p>
                  ${entry.reflection ? `<p><strong>Reflection:</strong> ${entry.reflection}</p>` : ''}
                  <p style="font-size: 11px; color: #6b7280; margin-top: 8px;">${new Date(entry.date).toLocaleDateString()}</p>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div class="pdf-footer">
            <span>${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</span>
            <span>Generated: ${date}</span>
          </div>
        </body>
        </html>
      `;

      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url, "_blank");
      if (printWindow) {
        printWindow.onload = () => printWindow.print();
      }
      toast({ title: "PDF Ready", description: "Your Bridge Framework PDF is ready for printing." });
    } catch (error) {
      toast({ title: "Error", description: "Failed to generate PDF", variant: "destructive" });
    } finally {
      setGeneratingBridgePDF(false);
    }
  };

  const averageEnergy = entries.length > 0
    ? Math.round(entries.slice(0, 7).reduce((sum, e) => sum + e.energyLevel, 0) / Math.min(entries.length, 7))
    : 0;

  const averageClarity = entries.length > 0
    ? Math.round(entries.slice(0, 7).reduce((sum, e) => sum + e.clarityScore, 0) / Math.min(entries.length, 7))
    : 0;

  const leaderClarityFAQs = [
    { question: "What is the I WILL framework?", answer: "The I WILL framework helps leaders turn intentions into committed actions through Intention, Worthiness, Integrity, Learning, and Leverage." },
    { question: "How does the I CAN'T assessment help?", answer: "The I CAN'T assessment identifies hidden barriers like Inaction, Cost concerns, Authority issues, Needs, and Trust that prevent leaders from taking action." },
    { question: "What self-care tools are available?", answer: "Access physical wellness tips, mental clarity exercises, emotional balance practices, boundary-setting guidance, and quick reset actions for busy leaders." },
  ];

  return (
    <Layout>
      <PageSEOConfig page="leaderClarity" additionalKeywords="I WILL framework, I CAN'T assessment, leadership self-care" />
      <FAQSchema faqs={leaderClarityFAQs} />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Demo Mode Activation Tip */}
          <DemoModeActivationTip
            description="sample clarity entries, transformation journal, and self-care tools"
            className="mb-6"
          />
          {/* Header with Back Button and Tour */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate(-1)}
                  className="shrink-0 hidden sm:flex"
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
                  <Heart className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">
                    Leader Clarity
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Self-care for leadership teams
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                {/* Demo Data Buttons */}
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={loadAllDemoData}
                  className="gap-1 text-xs sm:text-sm px-2 sm:px-3"
                >
                  <FlaskConical className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Load Demo</span>
                  <span className="sm:hidden">Demo</span>
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={clearAllData}
                  className="text-muted-foreground text-xs sm:text-sm px-2 sm:px-3"
                >
                  Clear
                </Button>
                
                {/* Show Me How Button - hidden on mobile */}
                <div className="hidden sm:block">
                  {getTourConfigForRoute("/leader-clarity") && (
                    <InteractiveHighlight 
                      targets={getTourConfigForRoute("/leader-clarity")!.targets}
                      featureName={getTourConfigForRoute("/leader-clarity")!.featureName}
                    />
                  )}
                </div>
              </div>
            </div>
            
            {/* Demo Mode Indicator */}
            {isDemoMode && (
              <div className="mt-4">
                <DemoDataIndicator 
                  label="Viewing sample leader clarity & self-care data"
                  clearedLabel="Demo mode active — Load sample data to explore"
                />
              </div>
            )}
          </div>

          {/* Daily Affirmation Banner */}
          <Card className="mb-6 bg-gradient-to-r from-primary/10 via-purple-500/10 to-pink-500/10 border-primary/20">
            <CardContent className="py-4">
              <div className="flex items-center gap-4">
                <Sparkles className="h-8 w-8 text-primary flex-shrink-0" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Today's Leadership Affirmation</p>
                  <p className="text-lg font-medium text-foreground italic">"{todayAffirmation}"</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          {entries.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-primary">{entries.length}</div>
                  <p className="text-sm text-muted-foreground">Check-Ins</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-500">{averageEnergy}/10</div>
                  <p className="text-sm text-muted-foreground">Avg Energy</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-purple-500">{averageClarity}/10</div>
                  <p className="text-sm text-muted-foreground">Avg Clarity</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-500">
                    {entries.filter(e => e.selfCareAction).length}
                  </div>
                  <p className="text-sm text-muted-foreground">Self-Care Actions</p>
                </CardContent>
              </Card>
            </div>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div data-tour="clarity-tabs" className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <TabsList className="inline-flex w-max sm:grid sm:w-full sm:grid-cols-8 gap-1">
                <TabsTrigger value="checkin" className="text-xs sm:text-sm px-2 sm:px-3 whitespace-nowrap">Check-In</TabsTrigger>
                <TabsTrigger value="icant" className="text-xs sm:text-sm px-2 sm:px-3 whitespace-nowrap">I CAN'T</TabsTrigger>
                <TabsTrigger value="bridge" className="text-xs sm:text-sm px-2 sm:px-3 whitespace-nowrap">Bridge</TabsTrigger>
                <TabsTrigger value="iwill" className="text-xs sm:text-sm px-2 sm:px-3 whitespace-nowrap"><span data-tour="iwill-tab">I WILL</span></TabsTrigger>
                <TabsTrigger value="journal" className="text-xs sm:text-sm px-2 sm:px-3 whitespace-nowrap">Journal</TabsTrigger>
                <TabsTrigger value="selfcare" className="text-xs sm:text-sm px-2 sm:px-3 whitespace-nowrap"><span data-tour="selfcare-tab">Self-Care</span></TabsTrigger>
                <TabsTrigger value="analytics" className="text-xs sm:text-sm px-2 sm:px-3 whitespace-nowrap"><span data-tour="analytics-tab">Analytics</span></TabsTrigger>
                <TabsTrigger value="history" className="text-xs sm:text-sm px-2 sm:px-3 whitespace-nowrap">History</TabsTrigger>
              </TabsList>
            </div>

            {/* Daily Check-In Tab */}
            <TabsContent value="checkin" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Energy & Clarity Scores */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-green-500" />
                      Energy & Clarity Check
                    </CardTitle>
                    <CardDescription>
                      Rate how you're feeling right now
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <div className="flex justify-between mb-2">
                        <Label>Energy Level</Label>
                        <span className="text-sm font-medium">{currentEntry.energyLevel}/10</span>
                      </div>
                      <Slider
                        value={[currentEntry.energyLevel || 5]}
                        onValueChange={([val]) => setCurrentEntry({ ...currentEntry, energyLevel: val })}
                        max={10}
                        min={1}
                        step={1}
                        className="mb-2"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Depleted</span>
                        <span>Energized</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-2">
                        <Label>Mental Clarity</Label>
                        <span className="text-sm font-medium">{currentEntry.clarityScore}/10</span>
                      </div>
                      <Slider
                        value={[currentEntry.clarityScore || 5]}
                        onValueChange={([val]) => setCurrentEntry({ ...currentEntry, clarityScore: val })}
                        max={10}
                        min={1}
                        step={1}
                        className="mb-2"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Foggy</span>
                        <span>Crystal Clear</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Top 3 Priorities */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-blue-500" />
                      Top 3 Priorities Today
                    </CardTitle>
                    <CardDescription>
                      What MUST get done? (Max 3 items)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {currentEntry.priorities?.map((priority, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                          <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center">
                            {index + 1}
                          </Badge>
                          <span className="flex-1 text-sm">{priority}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removePriority(index)}
                            className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                      {(currentEntry.priorities?.length || 0) < 3 && (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newPriority}
                            onChange={(e) => setNewPriority(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && addPriority()}
                            placeholder="Add a priority..."
                            className="flex-1 px-3 py-2 text-sm border rounded-lg bg-background"
                          />
                          <Button size="sm" onClick={addPriority} disabled={!newPriority.trim()}>
                            Add
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Gratitude & Wins */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sun className="h-5 w-5 text-yellow-500" />
                      Gratitude & Wins
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="gratitude">What are you grateful for today?</Label>
                      <Textarea
                        id="gratitude"
                        value={currentEntry.gratitude}
                        onChange={(e) => setCurrentEntry({ ...currentEntry, gratitude: e.target.value })}
                        placeholder="Name 1-3 things..."
                        rows={2}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="wins">Recent wins (big or small)</Label>
                      <Textarea
                        id="wins"
                        value={currentEntry.wins}
                        onChange={(e) => setCurrentEntry({ ...currentEntry, wins: e.target.value })}
                        placeholder="Celebrate your progress..."
                        rows={2}
                        className="mt-1"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Challenges & Self-Care */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-orange-500" />
                      Challenges & Self-Care
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="challenges">Current challenges or stressors</Label>
                      <Textarea
                        id="challenges"
                        value={currentEntry.challenges}
                        onChange={(e) => setCurrentEntry({ ...currentEntry, challenges: e.target.value })}
                        placeholder="What's weighing on you?"
                        rows={2}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="selfcare">One self-care action for today</Label>
                      <Textarea
                        id="selfcare"
                        value={currentEntry.selfCareAction}
                        onChange={(e) => setCurrentEntry({ ...currentEntry, selfCareAction: e.target.value })}
                        placeholder="What will you do to recharge?"
                        rows={2}
                        className="mt-1"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Reflection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-purple-500" />
                    Leadership Reflection
                  </CardTitle>
                  <CardDescription>
                    Any additional thoughts, insights, or notes for yourself
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={currentEntry.reflection}
                    onChange={(e) => setCurrentEntry({ ...currentEntry, reflection: e.target.value })}
                    placeholder="What's on your mind as a leader today?"
                    rows={3}
                  />
                </CardContent>
              </Card>

              {/* Save Button */}
              <div className="flex justify-center">
                <Button size="lg" onClick={handleSaveEntry} className="gap-2">
                  <Save className="h-5 w-5" />
                  Save Today's Check-In
                </Button>
              </div>
            </TabsContent>

            {/* I CANT Framework Tab */}
            <TabsContent value="icant" className="space-y-6">
              <Card className="bg-gradient-to-r from-red-500/10 via-orange-500/10 to-yellow-500/10 border-red-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                      <Shield className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <span className="text-xl">{icantFramework.title}</span>
                      <p className="text-sm font-normal text-muted-foreground mt-1">
                        {icantFramework.description}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={loadDemoIcantData} className="text-xs">
                        <FlaskConical className="h-3 w-3 mr-1" />
                        Load Demo Data
                      </Button>
                      <Button variant="ghost" size="sm" onClick={clearIcantData} className="text-xs text-muted-foreground">
                        Clear
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
              </Card>

              <div className="space-y-4">
                {icantFramework.steps.map((step) => (
                  <Card key={step.letter + step.word} className="overflow-hidden hover-scale transition-all">
                    <CardContent className="p-0">
                      <div className="flex">
                        <div className={`w-20 bg-gradient-to-b ${step.color} flex flex-col items-center justify-center py-6`}>
                          <span className="text-3xl font-bold text-white">{step.letter}</span>
                          <span className="text-xs text-white/80 mt-1">{step.word}</span>
                        </div>
                        <div className="flex-1 p-4">
                          <p className="font-medium text-foreground mb-2">
                            {step.prompt}
                          </p>
                          <div className="bg-muted/50 rounded-lg p-3 mt-3">
                            <p className="text-sm text-muted-foreground">
                              <span className="font-medium text-foreground">Example: </span>
                              {step.example}
                            </p>
                          </div>
                          <div className="mt-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm">Your Response</Label>
                              <VoiceRecorder 
                                onTranscript={(text) => updateIcantResponse(
                                  step.word, 
                                  icantResponses[step.word] ? `${icantResponses[step.word]} ${text}` : text
                                )}
                              />
                            </div>
                            <Textarea
                              placeholder={`Your response for "${step.word}"...`}
                              value={icantResponses[step.word] || ""}
                              onChange={(e) => updateIcantResponse(step.word, e.target.value)}
                              rows={2}
                            />
                            {icantResponses[step.word] && (
                              <TextToSpeech text={icantResponses[step.word]} variant="button" label="Listen" />
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-navy text-white">
                <CardContent className="py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                      <Lightbulb className="h-8 w-8 text-gold" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-1">Understanding Your Barriers</h4>
                      <p className="text-white/80 text-sm">
                        The I CAN'T framework helps you identify the hidden barriers holding you back from action. 
                        Once you name these obstacles—Inaction, Cost, Authority, Need, and Trust—you can develop 
                        strategies to overcome them. Use this alongside the I WILL framework to move from awareness to action.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Bridge: Barrier to Action Tab */}
            <TabsContent value="bridge" className="space-y-6">
              <Card className="bg-gradient-to-r from-red-500/5 via-purple-500/10 to-green-500/5 border-purple-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 via-purple-500 to-green-500 flex items-center justify-center">
                      <ArrowRight className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <span className="text-xl">Bridge: From Barrier to Action</span>
                      <p className="text-sm font-normal text-muted-foreground mt-1">
                        Connect each I CAN'T barrier to its corresponding I WILL action step
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={loadDemoBridgeData} className="text-xs">
                        <FlaskConical className="h-3 w-3 mr-1" />
                        Load Demo Data
                      </Button>
                      <Button variant="ghost" size="sm" onClick={clearBridgeData} className="text-xs text-muted-foreground">
                        Clear
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
              </Card>

              <div className="space-y-4">
                {barrierToBridge.map((item, index) => (
                  <Card key={index} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="grid md:grid-cols-[1fr,auto,1fr] items-stretch">
                        {/* Barrier Side */}
                        <div className={`p-5 bg-gradient-to-br ${item.barrier.letter === 'I' ? 'from-red-500/10' : item.barrier.letter === 'C' ? 'from-orange-500/10' : item.barrier.letter === 'A' ? 'from-yellow-500/10' : item.barrier.letter === 'N' ? 'from-blue-500/10' : 'from-purple-500/10'} to-transparent`}>
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${item.barrier.letter === 'I' ? 'from-red-500 to-red-600' : item.barrier.letter === 'C' ? 'from-orange-500 to-orange-600' : item.barrier.letter === 'A' ? 'from-yellow-500 to-yellow-600' : item.barrier.letter === 'N' ? 'from-blue-500 to-blue-600' : 'from-purple-500 to-purple-600'} flex items-center justify-center`}>
                              <span className="text-lg font-bold text-white">{item.barrier.letter}</span>
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{item.barrier.word}</p>
                              <p className="text-xs text-muted-foreground">{item.barrier.description}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-xs bg-background/50">I CAN'T Barrier</Badge>
                        </div>

                        {/* Bridge Arrow */}
                        <div className={`flex items-center justify-center px-4 py-2 bg-gradient-to-r ${item.color}`}>
                          <div className="flex flex-col items-center">
                            <ArrowRight className="h-6 w-6 text-white hidden md:block" />
                            <ChevronDown className="h-6 w-6 text-white md:hidden" />
                            <span className="text-[10px] text-white/80 font-medium mt-1">BRIDGE</span>
                          </div>
                        </div>

                        {/* Action Side */}
                        <div className={`p-5 bg-gradient-to-bl ${item.action.letter === 'I' ? 'from-blue-500/10' : item.action.letter === 'W' ? 'from-pink-500/10' : item.action.letter === 'L' ? 'from-purple-500/10' : 'from-green-500/10'} to-transparent`}>
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${item.action.letter === 'I' ? 'from-blue-500 to-blue-600' : item.action.letter === 'W' ? 'from-pink-500 to-rose-600' : item.action.letter === 'L' ? 'from-purple-500 to-violet-600' : 'from-green-500 to-emerald-600'} flex items-center justify-center`}>
                              <span className="text-lg font-bold text-white">{item.action.letter}</span>
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{item.action.word}</p>
                              <p className="text-xs text-muted-foreground">{item.action.description}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-xs bg-background/50 border-green-500/30 text-green-600">I WILL Action</Badge>
                        </div>
                      </div>

                      {/* Prompt Section */}
                      <div className="px-5 py-4 bg-muted/30 border-t">
                        <p className="text-sm text-muted-foreground mb-4">
                          <span className="font-medium text-foreground">Bridge Prompt: </span>
                          {item.action.prompt}
                        </p>
                        
                        {/* Response Input Fields */}
                        <div className="grid md:grid-cols-2 gap-4 mt-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-red-600">My Barrier</Label>
                            <Textarea
                              placeholder={`Describe your ${item.barrier.word.toLowerCase()} barrier...`}
                              value={bridgeResponses[`${item.barrier.word}-${item.action.word}`]?.barrier || ""}
                              onChange={(e) => updateBridgeResponse(`${item.barrier.word}-${item.action.word}`, "barrier", e.target.value)}
                              rows={2}
                              className="text-sm"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-green-600">My Action</Label>
                            <Textarea
                              placeholder={`Your ${item.action.word.toLowerCase()} action step...`}
                              value={bridgeResponses[`${item.barrier.word}-${item.action.word}`]?.action || ""}
                              onChange={(e) => updateBridgeResponse(`${item.barrier.word}-${item.action.word}`, "action", e.target.value)}
                              rows={2}
                              className="text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
                <CardContent className="py-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <TrendingUp className="h-8 w-8 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-lg mb-1">Your Transformation Path</h4>
                        <p className="text-muted-foreground text-sm">
                          Start with the I CAN'T tab to identify your barriers. Then use this Bridge to connect each barrier 
                          to action. Finally, complete your I WILL commitments to turn barriers into breakthroughs.
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={handleBridgePDFExport}
                      disabled={generatingBridgePDF}
                      className="shrink-0"
                    >
                      {generatingBridgePDF ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <FileDown className="h-4 w-4 mr-2" />
                      )}
                      Export Bridge PDF
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* I WILL Framework Tab */}
            <TabsContent value="iwill" className="space-y-6">
              <Card className="bg-gradient-to-r from-blue-500/10 via-green-500/10 to-amber-500/10 border-blue-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center">
                      <Target className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <span className="text-xl">{iwillFramework.title}</span>
                      <p className="text-sm font-normal text-muted-foreground mt-1">
                        {iwillFramework.description}
                      </p>
                    </div>
                  </CardTitle>
                </CardHeader>
              </Card>

              {/* I WILL Tracker with Voice Input */}
              <IWillTracker />

              {/* Accountability Partners */}
              <AccountabilityPartners />

              {/* Quick I WILL Starters */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-amber-500" />
                    Quick "I WILL" Starters
                  </CardTitle>
                  <CardDescription>
                    Common leadership commitments to inspire your own
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      "I WILL delegate one task this week that I've been holding onto",
                      "I WILL leave work on time twice this week",
                      "I WILL give specific recognition to 3 team members",
                      "I WILL take a real lunch break away from my desk",
                      "I WILL say no to one non-essential meeting",
                      "I WILL spend 15 minutes planning my week on Monday",
                      "I WILL ask for help when I'm overwhelmed",
                      "I WILL celebrate one team win publicly this week",
                    ].map((statement, index) => (
                      <div 
                        key={index} 
                        className="p-3 bg-muted/50 rounded-lg text-sm flex items-start gap-2 hover:bg-muted transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{statement}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
                <CardContent className="py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-1">Accountability Tip</h4>
                      <p className="text-white/90 text-sm">
                        Your I WILL commitments are now tracked with reminders! You'll receive notifications 
                        based on your chosen frequency. Share your commitments with an accountability partner 
                        for even better results.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Transformation Journal Tab */}
            <TabsContent value="journal" className="space-y-6">
              <Card className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 border-amber-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                      <BookOpen className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <span className="text-xl">Transformation Journal</span>
                      <p className="text-sm font-normal text-muted-foreground mt-1">
                        Record your journey from barriers to breakthroughs
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={loadDemoJournalData} className="text-xs">
                        <FlaskConical className="h-3 w-3 mr-1" />
                        Load Demo
                      </Button>
                      <Button variant="ghost" size="sm" onClick={clearJournalData} className="text-xs text-muted-foreground">
                        Clear
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
              </Card>

              {/* Weekly Journal Reminders */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-blue-500" />
                    Weekly Journal Reminders
                  </CardTitle>
                  <CardDescription>
                    Get reminded to reflect and journal your transformations
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${journalReminders.enabled ? 'bg-green-500/20' : 'bg-muted'}`}>
                        <Bell className={`h-5 w-5 ${journalReminders.enabled ? 'text-green-500' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <p className="font-medium">Reminder Notifications</p>
                        <p className="text-sm text-muted-foreground">
                          {journalReminders.enabled ? 'Active' : 'Disabled'} - {journalReminders.dayOfWeek}s at {journalReminders.reminderTime}
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant={journalReminders.enabled ? "outline" : "default"}
                      onClick={toggleJournalReminders}
                    >
                      {journalReminders.enabled ? 'Disable' : 'Enable'}
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Reminder Day</Label>
                      <select 
                        className="w-full p-2 border rounded-lg bg-background text-sm"
                        value={journalReminders.dayOfWeek}
                        onChange={(e) => setJournalReminders({ ...journalReminders, dayOfWeek: e.target.value })}
                      >
                        {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                          <option key={day} value={day}>{day}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Reminder Time</Label>
                      <input 
                        type="time"
                        className="w-full p-2 border rounded-lg bg-background text-sm"
                        value={journalReminders.reminderTime}
                        onChange={(e) => setJournalReminders({ ...journalReminders, reminderTime: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Email Notification */}
                  <div className="p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg border border-blue-500/20">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Mail className="h-5 w-5 text-blue-500" />
                        <span className="font-medium">Email Notifications</span>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={sendJournalReminderEmail}
                        disabled={sendingEmail || !user?.email}
                      >
                        {sendingEmail ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <Mail className="h-4 w-4 mr-2" />
                        )}
                        Send Test Email
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {user?.email 
                        ? `Reminders will be sent to ${user.email}`
                        : "Log in to receive email reminders"}
                    </p>
                  </div>
                  
                  <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      <strong>Tip:</strong> Consistent journaling helps identify patterns in your barriers and accelerates your growth. 
                      Sunday evenings are great for reflecting on the week ahead.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Monthly Transformation Goals */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Flag className="h-5 w-5 text-green-500" />
                    Monthly Transformation Goals
                  </CardTitle>
                  <CardDescription>
                    Set and track your monthly targets for growth
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Current Month Progress */}
                  {getCurrentMonthGoal() && (
                    <div className="p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold flex items-center gap-2">
                          <Trophy className="h-5 w-5 text-amber-500" />
                          {format(new Date(), "MMMM yyyy")} Progress
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Transformations</p>
                          <div className="flex items-center gap-2">
                            <Progress 
                              value={Math.min(100, (getCurrentMonthProgress().transformations / getCurrentMonthGoal()!.targetTransformations) * 100)} 
                              className="flex-1"
                            />
                            <span className="text-sm font-medium">
                              {getCurrentMonthProgress().transformations}/{getCurrentMonthGoal()!.targetTransformations}
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Reflections</p>
                          <div className="flex items-center gap-2">
                            <Progress 
                              value={Math.min(100, (getCurrentMonthProgress().reflections / getCurrentMonthGoal()!.targetReflections) * 100)} 
                              className="flex-1"
                            />
                            <span className="text-sm font-medium">
                              {getCurrentMonthProgress().reflections}/{getCurrentMonthGoal()!.targetReflections}
                            </span>
                          </div>
                        </div>
                      </div>
                      {getCurrentMonthGoal()!.focusBarrier && (
                        <p className="text-sm mt-3">
                          <span className="text-muted-foreground">Focus Barrier: </span>
                          <Badge variant="outline">{getCurrentMonthGoal()!.focusBarrier}</Badge>
                        </p>
                      )}
                    </div>
                  )}

                  {/* Set New Goal */}
                  <div className="space-y-4 pt-2">
                    <h4 className="font-medium text-sm text-muted-foreground">
                      Set {format(new Date(), "MMMM yyyy")} Goal
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Target Transformations</Label>
                        <div className="flex items-center gap-2">
                          <Slider 
                            value={[newGoal.targetTransformations]}
                            onValueChange={([val]) => setNewGoal({ ...newGoal, targetTransformations: val })}
                            max={20}
                            min={1}
                            step={1}
                          />
                          <span className="text-sm font-medium w-8">{newGoal.targetTransformations}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Target Reflections</Label>
                        <div className="flex items-center gap-2">
                          <Slider 
                            value={[newGoal.targetReflections]}
                            onValueChange={([val]) => setNewGoal({ ...newGoal, targetReflections: val })}
                            max={20}
                            min={1}
                            step={1}
                          />
                          <span className="text-sm font-medium w-8">{newGoal.targetReflections}</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Focus Barrier This Month</Label>
                      <select 
                        className="w-full p-2 border rounded-lg bg-background text-sm"
                        value={newGoal.focusBarrier}
                        onChange={(e) => setNewGoal({ ...newGoal, focusBarrier: e.target.value })}
                      >
                        <option value="Inaction">I - Inaction</option>
                        <option value="Cost">C - Cost</option>
                        <option value="Authority">A - Authority</option>
                        <option value="Need">N - Need</option>
                        <option value="Trust">T - Trust</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Goal Notes (optional)</Label>
                      <Textarea
                        placeholder="What specific outcomes do you want to achieve this month?"
                        value={newGoal.notes}
                        onChange={(e) => setNewGoal({ ...newGoal, notes: e.target.value })}
                        rows={2}
                      />
                    </div>
                    <Button onClick={saveMonthlyGoal} className="w-full">
                      <Flag className="h-4 w-4 mr-2" />
                      {getCurrentMonthGoal() ? "Update Goal" : "Set Goal"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Transformation Progress Chart */}
              {journalEntries.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-purple-500" />
                      Transformation Progress
                    </CardTitle>
                    <CardDescription>
                      Track your barrier-to-action journey over time
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Weekly Activity */}
                      <div className="space-y-4">
                        <h4 className="font-medium text-sm text-muted-foreground">Weekly Journal Activity</h4>
                        <div className="space-y-3">
                          {getProgressData().map((week, index) => (
                            <div key={index} className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span>{week.week}</span>
                                <span className="text-muted-foreground">{week.barriers} entries</span>
                              </div>
                              <div className="h-3 bg-muted rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-500"
                                  style={{ width: `${Math.min(100, week.barriers * 25)}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Barrier Type Breakdown */}
                      <div className="space-y-4">
                        <h4 className="font-medium text-sm text-muted-foreground">Barrier Type Breakdown</h4>
                        <div className="space-y-3">
                          {getBarrierTypeCounts().map((item, index) => {
                            const colors = ['from-red-500 to-red-600', 'from-orange-500 to-orange-600', 'from-yellow-500 to-yellow-600', 'from-blue-500 to-blue-600', 'from-purple-500 to-purple-600'];
                            const total = journalEntries.length;
                            const percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;
                            return (
                              <div key={item.name} className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span className="flex items-center gap-2">
                                    <span className={`w-3 h-3 rounded-full bg-gradient-to-r ${colors[index]}`} />
                                    {item.name}
                                  </span>
                                  <span className="text-muted-foreground">{item.value} ({percentage}%)</span>
                                </div>
                                <div className="h-2 bg-muted rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full bg-gradient-to-r ${colors[index]} rounded-full transition-all duration-500`}
                                    style={{ width: `${percentage}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Summary Stats */}
                    <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t">
                      <div className="text-center p-3 bg-muted/50 rounded-lg">
                        <p className="text-2xl font-bold text-primary">{journalEntries.length}</p>
                        <p className="text-xs text-muted-foreground">Total Transformations</p>
                      </div>
                      <div className="text-center p-3 bg-muted/50 rounded-lg">
                        <p className="text-2xl font-bold text-green-500">
                          {journalEntries.filter(e => e.reflection?.trim()).length}
                        </p>
                        <p className="text-xs text-muted-foreground">With Reflections</p>
                      </div>
                      <div className="text-center p-3 bg-muted/50 rounded-lg">
                        <p className="text-2xl font-bold text-purple-500">
                          {getProgressData().reduce((sum, w) => sum + w.barriers, 0)}
                        </p>
                        <p className="text-xs text-muted-foreground">Last 4 Weeks</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* New Journal Entry */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Save className="h-5 w-5 text-primary" />
                    New Transformation Entry
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>My Barrier (I CAN'T)</Label>
                        <VoiceRecorder 
                          onTranscript={(text) => setNewJournalEntry(prev => ({ 
                            ...prev, 
                            barrier: prev.barrier ? `${prev.barrier} ${text}` : text 
                          }))}
                        />
                      </div>
                      <select 
                        className="w-full p-2 border rounded-lg bg-background text-sm"
                        value={newJournalEntry.barrierType}
                        onChange={(e) => setNewJournalEntry(prev => ({ ...prev, barrierType: e.target.value }))}
                      >
                        <option value="Inaction">I - Inaction</option>
                        <option value="Cost">C - Cost</option>
                        <option value="Authority">A - Authority</option>
                        <option value="Need">N - Need</option>
                        <option value="Trust">T - Trust</option>
                      </select>
                      <Textarea
                        placeholder="What barrier am I facing? What's holding me back?"
                        value={newJournalEntry.barrier}
                        onChange={(e) => setNewJournalEntry(prev => ({ ...prev, barrier: e.target.value }))}
                        rows={3}
                      />
                      {newJournalEntry.barrier && (
                        <TextToSpeech text={newJournalEntry.barrier} variant="button" label="Listen" />
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>My Action (I WILL)</Label>
                        <VoiceRecorder 
                          onTranscript={(text) => setNewJournalEntry(prev => ({ 
                            ...prev, 
                            action: prev.action ? `${prev.action} ${text}` : text 
                          }))}
                        />
                      </div>
                      <select 
                        className="w-full p-2 border rounded-lg bg-background text-sm"
                        value={newJournalEntry.actionType}
                        onChange={(e) => setNewJournalEntry(prev => ({ ...prev, actionType: e.target.value }))}
                      >
                        <option value="Intention">I - Intention</option>
                        <option value="Worthiness">W - Worthiness</option>
                        <option value="Integrity">I - Integrity</option>
                        <option value="Learning">L - Learning</option>
                        <option value="Leverage">L - Leverage</option>
                      </select>
                      <Textarea
                        placeholder="What action will I take to overcome this barrier?"
                        value={newJournalEntry.action}
                        onChange={(e) => setNewJournalEntry(prev => ({ ...prev, action: e.target.value }))}
                        rows={3}
                      />
                      {newJournalEntry.action && (
                        <TextToSpeech text={newJournalEntry.action} variant="button" label="Listen" />
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Reflection (Optional)</Label>
                      <VoiceRecorder 
                        onTranscript={(text) => setNewJournalEntry(prev => ({ 
                          ...prev, 
                          reflection: prev.reflection ? `${prev.reflection} ${text}` : text 
                        }))}
                      />
                    </div>
                    <Textarea
                      placeholder="What did I learn? How do I feel about this transformation?"
                      value={newJournalEntry.reflection}
                      onChange={(e) => setNewJournalEntry(prev => ({ ...prev, reflection: e.target.value }))}
                      rows={2}
                    />
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <Button 
                      variant="outline" 
                      onClick={handleBridgePDFExport}
                      disabled={generatingBridgePDF}
                    >
                      {generatingBridgePDF ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <FileDown className="h-4 w-4 mr-2" />
                      )}
                      Export Bridge PDF
                    </Button>
                    <Button onClick={saveJournalEntry} className="bg-accent text-accent-foreground hover:bg-accent/90">
                      <Save className="h-4 w-4 mr-2" />
                      Save Transformation
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Journal History */}
              {journalEntries.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      My Transformations ({journalEntries.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {journalEntries.map((entry) => (
                      <Card key={entry.id} className="bg-muted/30">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30">
                                {entry.barrierType}
                              </Badge>
                              <ArrowRight className="h-4 w-4 text-muted-foreground" />
                              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
                                {entry.actionType}
                              </Badge>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {new Date(entry.date).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-red-600 mb-1">Barrier:</p>
                              <p className="text-sm">{entry.barrier}</p>
                              <TextToSpeech text={entry.barrier} className="mt-1" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-green-600 mb-1">Action:</p>
                              <p className="text-sm">{entry.action}</p>
                              <TextToSpeech text={entry.action} className="mt-1" />
                            </div>
                          </div>
                          {entry.reflection && (
                            <div className="mt-3 pt-3 border-t">
                              <p className="text-sm font-medium text-muted-foreground mb-1">Reflection:</p>
                              <p className="text-sm italic">{entry.reflection}</p>
                              <TextToSpeech text={entry.reflection} className="mt-1" />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Self-Care Toolkit Tab */}
            <TabsContent value="selfcare" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {selfCareCategories.map((category) => (
                  <Collapsible 
                    key={category.id}
                    open={expandedCards[category.id]}
                    onOpenChange={() => toggleCardExpansion(category.id)}
                  >
                    <Card className="overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                          <CardTitle className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`w-10 h-10 rounded-lg ${category.bgColor} flex items-center justify-center`}>
                                <category.icon className={`h-5 w-5 ${category.color}`} />
                              </div>
                              {category.label}
                            </div>
                            <div className="flex items-center gap-2">
                              <TextToSpeech 
                                text={`${category.label}. Tips: ${category.tips.join('. ')}. Examples: ${category.examples.map(e => `${e.title}: ${e.description}`).join('. ')}`} 
                              />
                              {expandedCards[category.id] ? (
                                <ChevronUp className="h-5 w-5 text-muted-foreground" />
                              ) : (
                                <ChevronDown className="h-5 w-5 text-muted-foreground" />
                              )}
                            </div>
                          </CardTitle>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CardContent className="pb-2">
                        <ul className="space-y-2">
                          {category.tips.map((tip, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                      <CollapsibleContent>
                        <CardContent className="pt-0">
                          <div className="border-t pt-4 mt-2">
                            <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                              <Sparkles className="h-4 w-4 text-accent" />
                              Practical Examples
                            </p>
                            <div className="space-y-3">
                              {category.examples.map((example, index) => (
                                <div key={index} className={`p-3 rounded-lg ${category.bgColor}`}>
                                  <div className="flex items-center justify-between mb-1">
                                    <p className="font-medium text-sm">{example.title}</p>
                                    <div className="flex items-center gap-2">
                                      <Badge variant="outline" className="text-xs">
                                        {example.duration}
                                      </Badge>
                                      <TextToSpeech text={`${example.title}. ${example.description}`} />
                                    </div>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{example.description}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                ))}
              </div>

              {/* Wellness Streak Tracker */}
              <WellnessStreakTracker />

              {/* Guided Breathing & Meditation */}
              <div className="grid md:grid-cols-2 gap-6">
                <GuidedBreathingTimer />
                <GuidedMeditation />
              </div>

              {/* Quick Self-Care Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Coffee className="h-5 w-5 text-amber-600" />
                    Quick Reset Actions (5 min or less)
                  </CardTitle>
                  <CardDescription>Click any action to see detailed instructions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {quickResetActions.map((action, index) => (
                      <Collapsible key={index} open={selectedQuickReset === index} onOpenChange={() => setSelectedQuickReset(selectedQuickReset === index ? null : index)}>
                        <CollapsibleTrigger asChild>
                          <Card className={`cursor-pointer transition-all ${selectedQuickReset === index ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'}`}>
                            <CardContent className="p-4 text-center">
                              <span className="text-2xl mb-2 block">{action.icon}</span>
                              <p className="font-medium text-sm">{action.label}</p>
                              <p className="text-xs text-muted-foreground">{action.desc}</p>
                            </CardContent>
                          </Card>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="mt-2">
                          <Card className="bg-primary/5 border-primary/20">
                            <CardContent className="p-4 space-y-4">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm">{action.instruction}</p>
                                <TextToSpeech text={action.instruction} />
                              </div>
                              {/* Link to Journal for Quick Journal */}
                              {'linkToJournal' in action && action.linkToJournal && (
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => setActiveTab("journal")}
                                  className="w-full mt-2"
                                >
                                  <BookOpen className="h-4 w-4 mr-2" />
                                  Open Transformation Journal
                                </Button>
                              )}
                              {/* Parasympathetic Nervous System Education for Deep Breaths */}
                              {'scienceNote' in action && action.scienceNote && (
                                <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                                  <div className="flex items-start justify-between gap-2 mb-2">
                                    <h4 className="font-semibold text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
                                      <Brain className="h-4 w-4" />
                                      {action.scienceNote.title}
                                    </h4>
                                    <TextToSpeech text={action.scienceNote.content} />
                                  </div>
                                  <p className="text-sm text-muted-foreground leading-relaxed">
                                    {action.scienceNote.content}
                                  </p>
                                  <div className="mt-3 grid grid-cols-2 gap-2">
                                    <div className="p-2 bg-background rounded text-center">
                                      <p className="text-xs text-muted-foreground">Breathing Pattern</p>
                                      <p className="font-semibold text-sm">4-4-6</p>
                                    </div>
                                    <div className="p-2 bg-background rounded text-center">
                                      <p className="text-xs text-muted-foreground">Repetitions</p>
                                      <p className="font-semibold text-sm">5 cycles</p>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </CollapsibleContent>
                      </Collapsible>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              <Card className="bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 border-blue-500/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                        <BarChart3 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <span className="text-xl">Transformation Analytics</span>
                        <p className="text-sm font-normal text-muted-foreground mt-1">
                          Track your I CAN'T → I WILL journey patterns
                        </p>
                      </div>
                    </CardTitle>
                    <JournalPDFExportLeader 
                      journalEntries={journalEntries} 
                      selfCareEntries={entries}
                      icantResponses={icantResponses}
                    />
                  </div>
                </CardHeader>
              </Card>

              <LeadershipAnalyticsCharts 
                journalEntries={journalEntries}
                icantResponses={icantResponses}
              />
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="space-y-6">
              {/* Demo Data Controls */}
              <Card className="bg-muted/50">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      <span className="font-medium">Self-Care Check-In History</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={loadDemoSelfCareData} className="text-xs">
                        <FlaskConical className="h-3 w-3 mr-1" />
                        Load Demo Data
                      </Button>
                      <Button variant="ghost" size="sm" onClick={clearSelfCareData} className="text-xs text-muted-foreground">
                        Clear All
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {entries.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Check-Ins Yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Start your leadership clarity journey by completing your first check-in.
                    </p>
                    <div className="flex gap-3 justify-center">
                      <Button onClick={() => document.querySelector('[value="checkin"]')?.dispatchEvent(new Event('click'))}>
                        Start Check-In
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                      <Button variant="outline" onClick={loadDemoSelfCareData}>
                        <FlaskConical className="h-4 w-4 mr-2" />
                        View Demo Data
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {entries.map((entry) => (
                    <Card key={entry.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Calendar className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">
                                {format(new Date(entry.date), "EEEE, MMMM d, yyyy")}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {format(new Date(entry.date), "h:mm a")}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-4 text-center">
                            <div>
                              <p className="text-lg font-bold text-green-500">{entry.energyLevel}</p>
                              <p className="text-xs text-muted-foreground">Energy</p>
                            </div>
                            <div>
                              <p className="text-lg font-bold text-purple-500">{entry.clarityScore}</p>
                              <p className="text-xs text-muted-foreground">Clarity</p>
                            </div>
                          </div>
                        </div>
                        
                        {entry.priorities.length > 0 && (
                          <div className="mb-3">
                            <p className="text-sm font-medium mb-1">Priorities:</p>
                            <div className="flex flex-wrap gap-2">
                              {entry.priorities.map((p, i) => (
                                <Badge key={i} variant="secondary">{p}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {entry.gratitude && (
                          <div className="mb-2">
                            <p className="text-sm"><span className="font-medium">Gratitude:</span> {entry.gratitude}</p>
                          </div>
                        )}
                        
                        {entry.selfCareAction && (
                          <div>
                            <p className="text-sm"><span className="font-medium">Self-Care:</span> {entry.selfCareAction}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
