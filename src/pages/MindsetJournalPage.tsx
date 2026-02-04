import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useDemo } from "@/contexts/DemoContext";
import { demoMindsetJournalEntries } from "@/lib/demoDataSeeder";
import { JournalGuidedTour, useJournalTour } from "@/components/JournalGuidedTour";
import { JournalAnalytics } from "@/components/JournalAnalytics";
import { JournalPDFExport } from "@/components/JournalPDFExport";
import { JournalEntrySkeleton, PageHeaderSkeleton } from "@/components/LoadingSkeletons";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import {
  BookOpen,
  Plus,
  Trash2,
  Calendar,
  Target,
  Heart,
  Lightbulb,
  Users,
  Award,
  Compass,
  Crown,
  Briefcase,
  Mic,
  Save,
  Sparkles,
  FlaskConical,
  HelpCircle,
  Play,
  BarChart3,
} from "lucide-react";

interface JournalEntry {
  id: string;
  date: string;
  type: "leadership" | "staff";
  icantReflection: string;
  iwillCommitment: string;
  gratitude: string;
  todaysFocus: string;
  wins: string;
  challenges: string;
  tomorrowIntention: string;
}

const leadershipPrompts = [
  { icon: Compass, label: "Intention", question: "What direction am I choosing today for my agency?" },
  { icon: Award, label: "Worthiness", question: "How am I investing in growth today?" },
  { icon: Target, label: "Integrity", question: "Are my actions aligned with my stated values?" },
  { icon: Lightbulb, label: "Learning", question: "What feedback am I open to receiving?" },
  { icon: Crown, label: "Leverage", question: "How am I using my strengths strategically?" },
];

const staffPrompts = [
  { icon: Heart, label: "Service", question: "How did I serve individuals with excellence today?" },
  { icon: Users, label: "Team", question: "How did I support my teammates?" },
  { icon: Target, label: "Growth", question: "What skill am I developing?" },
  { icon: Briefcase, label: "Compliance", question: "What compliance task did I complete thoroughly?" },
  { icon: Lightbulb, label: "Learning", question: "What did I learn today?" },
];

export default function MindsetJournalPage() {
  const [entries, setEntries] = useLocalStorage<JournalEntry[]>("mindset-journal-entries", []);
  const [activeTab, setActiveTab] = useState<"leadership" | "staff" | "analytics">("leadership");
  const [showForm, setShowForm] = useState(false);
  const [activeField, setActiveField] = useState<string | null>(null);
  const [showDemoGlow, setShowDemoGlow] = useState(false);
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const { showTour, setShowTour, startTour, hasCompletedTour } = useJournalTour();
  
  const [formData, setFormData] = useState({
    icantReflection: "",
    iwillCommitment: "",
    gratitude: "",
    todaysFocus: "",
    wins: "",
    challenges: "",
    tomorrowIntention: "",
  });

  // Load demo data when demo mode is enabled
  useEffect(() => {
    if (isDemoMode) {
      // Check if demo data needs to be loaded
      const hasDemoEntries = entries.some(e => e.id.startsWith("mj-"));
      
      if (!hasDemoEntries) {
        setEntries(demoMindsetJournalEntries as JournalEntry[]);
        setShowDemoGlow(true);
        toast({
          title: "Demo Data Loaded",
          description: "Sample journal entries have been added for demonstration.",
        });
        
        // Remove glow effect after 3 seconds
        setTimeout(() => setShowDemoGlow(false), 3000);
      }
    }
  }, [isDemoMode]);

  // Show tour for first-time users
  useEffect(() => {
    if (!hasCompletedTour() && entries.length === 0 && !isDemoMode) {
      // Delay a bit to let page render
      const timer = setTimeout(() => setShowTour(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDemoToggle = (enabled: boolean) => {
    if (enabled) {
      enableDemoMode();
    } else {
      // Clear demo entries when disabling
      setEntries(prev => prev.filter(e => !e.id.startsWith("mj-")));
      disableDemoMode();
    }
  };

  const handleVoiceTranscript = (text: string) => {
    if (activeField) {
      setFormData(prev => ({
        ...prev,
        [activeField]: prev[activeField as keyof typeof prev] + " " + text,
      }));
      toast({
        title: "Voice captured",
        description: "Your speech has been added to the field.",
      });
    }
  };

  const handleSaveEntry = () => {
    if (!formData.iwillCommitment.trim()) {
      toast({
        title: "Required Field",
        description: "Please enter at least your I WILL commitment.",
        variant: "destructive",
      });
      return;
    }

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      type: activeTab === "analytics" ? "leadership" : activeTab,
      ...formData,
    };

    setEntries(prev => [newEntry, ...prev]);
    setFormData({
      icantReflection: "",
      iwillCommitment: "",
      gratitude: "",
      todaysFocus: "",
      wins: "",
      challenges: "",
      tomorrowIntention: "",
    });
    setShowForm(false);

    toast({
      title: "Entry Saved",
      description: "Your mindset journal entry has been recorded.",
    });
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
    toast({
      title: "Entry Deleted",
      description: "The journal entry has been removed.",
    });
  };

  const filteredEntries = entries.filter(e => activeTab === "analytics" ? true : e.type === activeTab);
  const prompts = activeTab === "staff" ? staffPrompts : leadershipPrompts;

  const renderField = (
    label: string,
    field: keyof typeof formData,
    placeholder: string,
    multiline = true
  ) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        <VoiceRecorder
          onTranscript={handleVoiceTranscript}
          className="scale-90"
        />
      </div>
      {multiline ? (
        <Textarea
          placeholder={placeholder}
          value={formData[field]}
          onChange={(e) => setFormData(prev => ({ ...prev, [field]: e.target.value }))}
          onFocus={() => setActiveField(field)}
          className="min-h-[80px]"
        />
      ) : (
        <Input
          placeholder={placeholder}
          value={formData[field]}
          onChange={(e) => setFormData(prev => ({ ...prev, [field]: e.target.value }))}
          onFocus={() => setActiveField(field)}
        />
      )}
    </div>
  );

  return (
    <Layout>
      {/* Guided Tour */}
      <JournalGuidedTour 
        open={showTour} 
        onOpenChange={setShowTour}
        onComplete={() => setShowForm(true)}
      />

      <div className={`container mx-auto px-4 py-8 max-w-4xl transition-all duration-1000 ${showDemoGlow ? 'animate-demo-glow' : ''}`}>
        {/* Demo Mode Indicator with Controls */}
        <div className={`mb-4 p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-500 ${
          isDemoMode 
            ? showDemoGlow 
              ? 'bg-emerald-500/20 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.4)] animate-pulse' 
              : 'bg-emerald-500/10 border-emerald-500/30'
            : 'bg-muted/30 border-border'
        }`}>
          <div className="flex items-center gap-2">
            {isDemoMode ? (
              <>
                <FlaskConical className={`h-5 w-5 text-emerald-600 dark:text-emerald-400 ${showDemoGlow ? 'animate-spin' : ''}`} />
                <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                  {showDemoGlow ? 'Loading demo data...' : 'Demo Mode Active - Sample entries loaded'}
                </span>
              </>
            ) : (
              <>
                <FlaskConical className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Enable demo mode to see sample journal entries
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={startTour}
              className="gap-1 text-xs"
            >
              <Play className="h-3 w-3" />
              How It Works
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Demo</span>
              <Switch 
                checked={isDemoMode} 
                onCheckedChange={handleDemoToggle}
                className="data-[state=checked]:bg-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start gap-4 mb-8 text-center sm:text-left">
          <div>
            <h1 className="text-lg sm:text-2xl md:text-3xl font-display font-bold text-foreground flex items-center justify-center sm:justify-start gap-2 whitespace-nowrap">
              <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-gold shrink-0" />
              Transformation Journal
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              I CAN'T to I WILL
            </p>
          </div>
          <div className="flex gap-2">
            <JournalPDFExport entries={entries} type={activeTab === "analytics" ? "leadership" : activeTab} />
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-gold text-navy hover:bg-gold/90"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Entry
            </Button>
          </div>
        </div>

        {/* Journal Type Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "leadership" | "staff" | "analytics")}>
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-3 mb-6">
            <TabsTrigger value="leadership" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px] gap-1">
              <Crown className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Leadership
            </TabsTrigger>
            <TabsTrigger value="staff" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px] gap-1">
              <Briefcase className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Staff
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px] gap-1">
              <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Daily Prompts */}
          <Card className="mb-6 bg-gradient-to-r from-navy/5 to-gold/5 border-gold/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Today's {activeTab === "leadership" ? "Leadership" : "Staff"} Prompts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                {prompts.map((prompt, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center text-center p-3 bg-card rounded-lg border"
                  >
                    <prompt.icon className="h-5 w-5 text-gold mb-2" />
                    <span className="text-xs font-semibold text-foreground">{prompt.label}</span>
                    <span className="text-[10px] text-muted-foreground mt-1">{prompt.question}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* New Entry Form */}
          {showForm && (
            <Card className="mb-6 border-gold/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-gold" />
                  {format(new Date(), "EEEE, MMMM d, yyyy")}
                </CardTitle>
                <CardDescription>
                  {activeTab === "leadership" 
                    ? "Reflect on your leadership journey and commitments"
                    : "Document your daily service and growth"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* I CAN'T Reflection */}
                <div className="p-4 bg-destructive/5 rounded-lg border border-destructive/20">
                  <h4 className="font-semibold text-destructive mb-3">I CAN'T Reflection</h4>
                  {renderField(
                    "What I CAN'T thinking showed up today?",
                    "icantReflection",
                    "What excuses, fears, or limiting beliefs did you notice?"
                  )}
                </div>

                {/* I WILL Commitment */}
                <div className="p-4 bg-[hsl(var(--traffic-green))]/5 rounded-lg border border-[hsl(var(--traffic-green))]/20">
                  <h4 className="font-semibold text-[hsl(var(--traffic-green))] mb-3">I WILL Commitment</h4>
                  {renderField(
                    "My I WILL statement for today/tomorrow *",
                    "iwillCommitment",
                    "Transform your I CAN'T into a specific I WILL commitment"
                  )}
                </div>

                {/* Gratitude */}
                {renderField(
                  "What am I grateful for?",
                  "gratitude",
                  "List 3 things you're grateful for today"
                )}

                {/* Today's Focus */}
                {renderField(
                  "Today's main focus",
                  "todaysFocus",
                  "What's the one thing that matters most today?",
                  false
                )}

                {/* Wins */}
                {renderField(
                  "Today's wins",
                  "wins",
                  "What went well today? Celebrate small victories!"
                )}

                {/* Challenges */}
                {renderField(
                  "Challenges faced",
                  "challenges",
                  "What obstacles did you encounter? How did you handle them?"
                )}

                {/* Tomorrow's Intention */}
                {renderField(
                  "Tomorrow's intention",
                  "tomorrowIntention",
                  "How will you show up tomorrow?",
                  false
                )}

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleSaveEntry}
                    className="flex-1 bg-gold text-navy hover:bg-gold/90"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Entry
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Previous Entries */}
          <TabsContent value={activeTab} className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Your {activeTab === "leadership" ? "Leadership" : "Staff"} Journal Entries</CardTitle>
                <CardDescription>
                  {filteredEntries.length} {filteredEntries.length === 1 ? "entry" : "entries"} recorded
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredEntries.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      No journal entries yet. Start your mindset journey today!
                    </p>
                    <Button
                      onClick={() => setShowForm(true)}
                      className="mt-4 bg-gold text-navy hover:bg-gold/90"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create Your First Entry
                    </Button>
                  </div>
                ) : (
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-4">
                      {filteredEntries.map((entry) => (
                        <Card key={entry.id} className="bg-muted/30">
                          <CardContent className="pt-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm font-medium">
                                  {format(new Date(entry.date), "EEEE, MMMM d, yyyy 'at' h:mm a")}
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteEntry(entry.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>

                            {entry.icantReflection && (
                              <div className="mb-3 p-3 bg-destructive/5 rounded-lg">
                                <Badge variant="outline" className="mb-2 text-destructive border-destructive/30">
                                  I CAN'T Reflection
                                </Badge>
                                <p className="text-sm text-muted-foreground">{entry.icantReflection}</p>
                              </div>
                            )}

                            <div className="mb-3 p-3 bg-[hsl(var(--traffic-green))]/5 rounded-lg">
                              <Badge variant="outline" className="mb-2 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30">
                                I WILL Commitment
                              </Badge>
                              <p className="text-sm font-medium">{entry.iwillCommitment}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-sm">
                              {entry.gratitude && (
                                <div>
                                  <span className="font-medium text-gold">Gratitude:</span>
                                  <p className="text-muted-foreground">{entry.gratitude}</p>
                                </div>
                              )}
                              {entry.todaysFocus && (
                                <div>
                                  <span className="font-medium text-gold">Focus:</span>
                                  <p className="text-muted-foreground">{entry.todaysFocus}</p>
                                </div>
                              )}
                              {entry.wins && (
                                <div>
                                  <span className="font-medium text-[hsl(var(--traffic-green))]">Wins:</span>
                                  <p className="text-muted-foreground">{entry.wins}</p>
                                </div>
                              )}
                              {entry.challenges && (
                                <div>
                                  <span className="font-medium text-traffic-yellow">Challenges:</span>
                                  <p className="text-muted-foreground">{entry.challenges}</p>
                                </div>
                              )}
                            </div>

                            {entry.tomorrowIntention && (
                              <div className="mt-3 pt-3 border-t">
                                <span className="font-medium text-accent">Tomorrow:</span>
                                <p className="text-sm text-muted-foreground">{entry.tomorrowIntention}</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="mt-0">
            <JournalAnalytics entries={entries} />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
