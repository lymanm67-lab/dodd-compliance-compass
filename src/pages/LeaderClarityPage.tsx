import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "@/hooks/use-toast";
import { IWillTracker } from "@/components/IWillTracker";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { AccountabilityPartners } from "@/components/AccountabilityPartners";
import {
  Heart,
  Brain,
  Target,
  Coffee,
  Sun,
  Moon,
  Sparkles,
  CheckCircle2,
  Clock,
  TrendingUp,
  Lightbulb,
  Shield,
  Users,
  Calendar,
  ArrowRight,
  Save,
  Mic,
  ChevronDown,
} from "lucide-react";
import { format } from "date-fns";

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
  },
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
  title: "I CAN'T Barrier Assessment",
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
  title: "I WILL Action Framework",
  description: "Turn intentions into committed actions for leadership excellence",
  steps: [
    {
      letter: "I",
      word: "Intent",
      prompt: "What specific outcome do I want to achieve?",
      example: "I want to improve team communication and reduce misunderstandings.",
      icon: Target,
      color: "from-blue-500 to-blue-600",
    },
    {
      letter: "W",
      word: "Why",
      prompt: "Why does this matter to me and my team? What's the deeper purpose?",
      example: "Clear communication builds trust and helps us deliver better services to our clients.",
      icon: Heart,
      color: "from-pink-500 to-rose-600",
    },
    {
      letter: "I",
      word: "Implement",
      prompt: "What specific actions will I take? Be concrete and measurable.",
      example: "I will hold 15-minute daily standups and send weekly written updates every Friday.",
      icon: CheckCircle2,
      color: "from-green-500 to-emerald-600",
    },
    {
      letter: "L",
      word: "Learn",
      prompt: "What resources, skills, or support do I need? Who can help me?",
      example: "I'll research effective meeting frameworks and ask my mentor for feedback.",
      icon: Brain,
      color: "from-purple-500 to-violet-600",
    },
    {
      letter: "L",
      word: "Launch",
      prompt: "When will I start? Set a specific date and first action.",
      example: "I will start this Monday with our first standup at 9 AM and review after 2 weeks.",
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
      word: "Intent",
      description: "Define exactly what you want to achieve",
      prompt: "Convert your avoidance into a clear goal: 'I will [specific action] by [date]'",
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
      word: "Why",
      description: "Connect to your deeper purpose",
      prompt: "Reframe the cost: What's the cost of NOT acting? Why is this worth the investment?",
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
      word: "Implement",
      description: "Take ownership of what you CAN control",
      prompt: "What actions are within your authority right now? Start there.",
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
      word: "Learn",
      description: "Identify resources and support",
      prompt: "Who can help? What skills or resources do you need to acquire?",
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
      word: "Launch",
      description: "Start small and build confidence",
      prompt: "What small first step would build trust? Set a date and take action.",
    },
    color: "from-purple-500 to-amber-500",
  },
];

export default function LeaderClarityPage() {
  const [entries, setEntries] = useLocalStorage<ClarityEntry[]>("leaderClarityEntries", []);
  const [profile, setProfile] = useLocalStorage<LeaderProfile>("leaderProfile", {
    role: "",
    focusAreas: [],
    weeklyCheckInDay: "Monday",
  });
  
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

  const averageEnergy = entries.length > 0
    ? Math.round(entries.slice(0, 7).reduce((sum, e) => sum + e.energyLevel, 0) / Math.min(entries.length, 7))
    : 0;

  const averageClarity = entries.length > 0
    ? Math.round(entries.slice(0, 7).reduce((sum, e) => sum + e.clarityScore, 0) / Math.min(entries.length, 7))
    : 0;

  return (
    <Layout>
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-display font-bold text-foreground">
                  Leader Clarity & Self-Care
                </h1>
                <p className="text-muted-foreground">
                  For DOOs, CEOs, and Leadership Teams
                </p>
              </div>
            </div>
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

          <Tabs defaultValue="checkin" className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="checkin">Check-In</TabsTrigger>
              <TabsTrigger value="icant">I CAN'T</TabsTrigger>
              <TabsTrigger value="bridge">Bridge</TabsTrigger>
              <TabsTrigger value="iwill">I WILL</TabsTrigger>
              <TabsTrigger value="selfcare">Self-Care</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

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
                    <div>
                      <span className="text-xl">{icantFramework.title}</span>
                      <p className="text-sm font-normal text-muted-foreground mt-1">
                        {icantFramework.description}
                      </p>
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
                          <Textarea
                            placeholder={`Your response for "${step.word}"...`}
                            className="mt-3"
                            rows={2}
                          />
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
                    <div>
                      <span className="text-xl">Bridge: From Barrier to Action</span>
                      <p className="text-sm font-normal text-muted-foreground mt-1">
                        Connect each I CAN'T barrier to its corresponding I WILL action step
                      </p>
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
                        <p className="text-sm text-muted-foreground">
                          <span className="font-medium text-foreground">Bridge Prompt: </span>
                          {item.action.prompt}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
                <CardContent className="py-6">
                  <div className="flex items-center gap-4">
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

            {/* Self-Care Toolkit Tab */}
            <TabsContent value="selfcare" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {selfCareCategories.map((category) => (
                  <Card key={category.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <div className={`w-10 h-10 rounded-lg ${category.bgColor} flex items-center justify-center`}>
                          <category.icon className={`h-5 w-5 ${category.color}`} />
                        </div>
                        {category.label}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {category.tips.map((tip, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Quick Self-Care Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Coffee className="h-5 w-5 text-amber-600" />
                    Quick Reset Actions (5 min or less)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Deep Breaths", desc: "5 slow breaths", icon: "🌬️" },
                      { label: "Stretch Break", desc: "Stand & stretch", icon: "🧘" },
                      { label: "Gratitude Pause", desc: "Name 3 good things", icon: "✨" },
                      { label: "Walk & Talk", desc: "Brief walk outside", icon: "🚶" },
                      { label: "Hydrate", desc: "Drink a full glass", icon: "💧" },
                      { label: "Music Moment", desc: "1 uplifting song", icon: "🎵" },
                      { label: "Quick Journal", desc: "Write 3 sentences", icon: "📝" },
                      { label: "Connect", desc: "Text someone you care about", icon: "💬" },
                    ].map((action, index) => (
                      <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                        <CardContent className="p-4 text-center">
                          <span className="text-2xl mb-2 block">{action.icon}</span>
                          <p className="font-medium text-sm">{action.label}</p>
                          <p className="text-xs text-muted-foreground">{action.desc}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="space-y-6">
              {entries.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Check-Ins Yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Start your leadership clarity journey by completing your first check-in.
                    </p>
                    <Button onClick={() => document.querySelector('[value="checkin"]')?.dispatchEvent(new Event('click'))}>
                      Start Check-In
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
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
