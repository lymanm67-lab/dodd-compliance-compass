import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { 
  Lightbulb,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  FileText,
  DollarSign,
  Users,
  Clock,
  Phone,
  Download,
  GraduationCap,
  Shield,
  Zap,
  Heart,
  Target,
  Brain,
  Save,
  FolderOpen,
  Sparkles,
  Home,
  ChevronRight,
  Pencil
} from "lucide-react";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { TextToSpeech } from "@/components/TextToSpeech";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { demoIdeaEvaluatorData, demoIdeaFormData, DemoIdeaEvaluation } from "@/lib/demoDataSeeder";

interface EvaluationResult {
  overallStatus: "green" | "yellow" | "red";
  overallScore: number;
  summary: string;
  dimensions: {
    complianceRisk: { score: number; label: string; explanation: string };
    operationalCapacity: { score: number; label: string; explanation: string };
    financialReality: { score: number; label: string; explanation: string };
    documentationLoad: { score: number; label: string; explanation: string };
    leadershipImpact: { score: number; label: string; explanation: string };
  };
  actionItems: {
    fixFirst: { title: string; description: string };
    monitoringStep: { title: string; description: string };
    trainingGap: { title: string; description: string };
  };
  recommendedCTA: "strategy_call" | "checklist" | "course";
}

// Screen 1: What are you thinking about?
const IDEA_CATEGORIES = [
  { value: "new_service", label: "Add a new service", description: "Launch a new service line like Adult Day, Remote Support, etc." },
  { value: "expand_county", label: "Expand to a new county", description: "Grow your geographic coverage area" },
  { value: "staffing_change", label: "Change staffing model or schedules", description: "Restructure how you staff services" },
  { value: "new_program_location", label: "Launch a new program or location", description: "Open a new facility or start a new program" },
  { value: "citation_response", label: "Respond to a citation or corrective action", description: "Address compliance issues proactively" },
];

const INDIVIDUALS_AFFECTED = [
  { value: "1-5", label: "1-5 individuals" },
  { value: "6-15", label: "6-15 individuals" },
  { value: "16-30", label: "16-30 individuals" },
  { value: "31-50", label: "31-50 individuals" },
  { value: "50+", label: "50+ individuals" },
];

const STAFF_COUNT = [
  { value: "1-3", label: "1-3 staff" },
  { value: "4-10", label: "4-10 staff" },
  { value: "11-20", label: "11-20 staff" },
  { value: "21-40", label: "21-40 staff" },
  { value: "40+", label: "40+ staff" },
];

const CITATION_HISTORY = [
  { value: "none", label: "No citations in this area" },
  { value: "past_resolved", label: "Past citations, all resolved" },
  { value: "recurring", label: "Recurring issues in this area" },
  { value: "current", label: "Currently addressing citations" },
];

const POLICY_STATUS = [
  { value: "complete", label: "Yes, policies and training are current" },
  { value: "partial", label: "Partially - some gaps exist" },
  { value: "minimal", label: "Minimal - significant work needed" },
  { value: "none", label: "No - would need to create from scratch" },
];

const TIMELINE = [
  { value: "30_days", label: "Within 30 days" },
  { value: "60_days", label: "Within 60 days" },
  { value: "90_days", label: "Within 90 days" },
  { value: "6_months", label: "Within 6 months" },
  { value: "1_year", label: "Within a year" },
];

export default function IdeaEvaluatorPage() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [ideaName, setIdeaName] = useState("");
  const [savedIdeas, setSavedIdeas] = useState<Array<{
    id: string;
    name: string;
    category: string;
    result: EvaluationResult | null;
    date: string;
  }>>([]);
  const [showSavedIdeas, setShowSavedIdeas] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [demoSavedIdeas, setDemoSavedIdeas] = useState<DemoIdeaEvaluation[]>([]);
  const [selectedDemoIdea, setSelectedDemoIdea] = useState<DemoIdeaEvaluation | null>(null);
  
  const [formData, setFormData] = useState({
    ideaCategory: "",
    description: "",
    individualsAffected: "",
    staffCount: "",
    citationHistory: "",
    policyStatus: "",
    timeline: "",
    biggestFear: "",
  });

  // Load saved ideas from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("evaluatedIdeas");
    if (saved) {
      try {
        setSavedIdeas(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading saved ideas:", e);
      }
    }
  }, []);

  // Load demo data when demo mode is enabled
  useEffect(() => {
    if (isDemoMode) {
      setDemoSavedIdeas(demoIdeaEvaluatorData);
    } else {
      setDemoSavedIdeas([]);
      setSelectedDemoIdea(null);
    }
  }, [isDemoMode]);

  // Function to load a demo evaluation
  const loadDemoEvaluation = (demoIdea: DemoIdeaEvaluation) => {
    setSelectedDemoIdea(demoIdea);
    setFormData(demoIdea.formData);
    setResult(demoIdea.result);
    setIdeaName(demoIdea.name);
    setStep(3);
    toast.success(`Loaded demo evaluation: ${demoIdea.name}`);
  };

  // Function to pre-fill with demo form data
  const prefillDemoForm = () => {
    setFormData(demoIdeaFormData);
    toast.success("Form pre-filled with demo data");
  };

  const totalSteps = 2;
  const progressPercent = step === 1 ? 50 : 100;

  const canProceed = () => {
    if (step === 1) {
      return formData.ideaCategory && formData.description.trim().length >= 10;
    }
    if (step === 2) {
      return formData.individualsAffected && formData.staffCount && 
             formData.citationHistory && formData.policyStatus && 
             formData.timeline;
    }
    return false;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("evaluate-idea", {
        body: formData,
      });

      if (error) throw error;

      if (data.error) {
        toast.error(data.error);
        return;
      }

      setResult(data);
      setStep(3);
    } catch (err: unknown) {
      console.error("Evaluation error:", err);
      toast.error("Failed to evaluate your idea. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setResult(null);
    setIdeaName("");
    setIsSaved(false);
    setSelectedDemoIdea(null);
    setFormData({
      ideaCategory: "",
      description: "",
      individualsAffected: "",
      staffCount: "",
      citationHistory: "",
      policyStatus: "",
      timeline: "",
      biggestFear: "",
    });
  };

  const handleSaveIdea = async () => {
    if (!user) {
      toast.error("Please sign in to save your idea");
      return;
    }
    
    if (!ideaName.trim()) {
      toast.error("Please enter a name for your idea");
      return;
    }
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from("evaluated_ideas")
        .insert([{
          user_id: user.id,
          idea_name: ideaName.trim(),
          idea_category: formData.ideaCategory,
          description: formData.description,
          form_data: JSON.parse(JSON.stringify(formData)),
          result: result ? JSON.parse(JSON.stringify(result)) : null,
          status: "evaluated"
        }]);

      if (error) throw error;
      
      setIsSaved(true);
      toast.success("Idea saved to your dashboard!");
    } catch (err) {
      console.error("Error saving idea:", err);
      toast.error("Failed to save idea");
    } finally {
      setSaving(false);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "green":
        return {
          icon: CheckCircle2,
          color: "text-[hsl(var(--traffic-green))]",
          bg: "bg-[hsl(var(--traffic-green))]/10",
          border: "border-[hsl(var(--traffic-green))]/30",
          label: "Looking Good!",
          message: "This idea has strong potential with manageable risk.",
        };
      case "yellow":
        return {
          icon: AlertTriangle,
          color: "text-[hsl(var(--traffic-yellow))]",
          bg: "bg-[hsl(var(--traffic-yellow))]/10",
          border: "border-[hsl(var(--traffic-yellow))]/30",
          label: "Proceed With Caution",
          message: "High potential, but your compliance and capacity scores need attention.",
        };
      case "red":
        return {
          icon: XCircle,
          color: "text-[hsl(var(--traffic-red))]",
          bg: "bg-[hsl(var(--traffic-red))]/10",
          border: "border-[hsl(var(--traffic-red))]/30",
          label: "Citation Risk High",
          message: "If you launch in the next 60 days, your risk of citations and burnout is high.",
        };
      default:
        return {
          icon: AlertTriangle,
          color: "text-muted-foreground",
          bg: "bg-muted",
          border: "border-border",
          label: "Unknown",
          message: "",
        };
    }
  };

  const getDimensionIcon = (dimension: string) => {
    switch (dimension) {
      case "complianceRisk": return Shield;
      case "operationalCapacity": return Users;
      case "financialReality": return DollarSign;
      case "documentationLoad": return FileText;
      case "leadershipImpact": return Brain;
      default: return Target;
    }
  };

  const getDimensionLabel = (dimension: string) => {
    switch (dimension) {
      case "complianceRisk": return "Compliance Risk Score";
      case "operationalCapacity": return "Operational Capacity Score";
      case "financialReality": return "Financial Reality Score";
      case "documentationLoad": return "Documentation & Training Load";
      case "leadershipImpact": return "Leadership & Stress Impact";
      default: return dimension;
    }
  };

  // Edit mode handler - keeps form data but returns to step 1
  const handleEditEvaluation = () => {
    setStep(1);
    setResult(null);
    setIsSaved(false);
    toast.info("Edit your answers and re-evaluate");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="bg-muted/30 border-b border-border">
        <div className="container px-4 py-2">
          <ol className="flex items-center flex-wrap gap-1 text-sm">
            <li className="flex items-center">
              <Link
                to="/"
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-muted"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Home</span>
              </Link>
            </li>
            <ChevronRight className="h-4 w-4 text-muted-foreground mx-1 flex-shrink-0" />
            <li className="flex items-center">
              <span className="flex items-center gap-1.5 text-muted-foreground px-2 py-1">
                <Target className="h-3.5 w-3.5" />
                <span>Prepare</span>
              </span>
            </li>
            <ChevronRight className="h-4 w-4 text-muted-foreground mx-1 flex-shrink-0" />
            <li className="flex items-center">
              <span className="flex items-center gap-1.5 font-medium text-foreground px-2 py-1 rounded-md bg-primary/10">
                <Lightbulb className="h-3.5 w-3.5 text-primary" />
                <span>Idea Evaluator</span>
              </span>
            </li>
          </ol>
        </div>
      </nav>
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-3xl">
          
          {step < 3 && (
            <>
              {/* Hero Section */}
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-accent to-accent/60 mb-6 shadow-gold">
                  <Lightbulb className="h-10 w-10 text-accent-foreground" />
                </div>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
                  Compliance Compass Idea Checker
                </h1>
                <p className="text-muted-foreground max-w-xl mx-auto text-lg">
                  In 5-7 questions, find out if your next idea is smart, compliant, and sustainable—or if it&apos;s a citation waiting to happen.
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  For DODD agency owners, DOOs, HR leads, and QIDPs
                </p>
              </div>

              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Step {step} of {totalSteps}</span>
                  <span className="text-muted-foreground">{progressPercent}% complete</span>
                </div>
                <Progress value={progressPercent} className="h-2" />
              </div>

              {/* Demo Mode Panel */}
              {isDemoMode && (
                <Card className="mb-6 border-accent/50 bg-accent/5">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-accent" />
                      <CardTitle className="text-lg">Demo Mode Active</CardTitle>
                      <DemoDataBadge />
                    </div>
                    <CardDescription>
                      Explore pre-evaluated ideas or pre-fill the form with sample data
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Pre-fill form button */}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={prefillDemoForm}
                      className="w-full justify-start"
                    >
                      <Zap className="mr-2 h-4 w-4" />
                      Pre-fill form with sample data
                    </Button>
                    
                    {/* Demo saved evaluations */}
                    {demoSavedIdeas.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">View Demo Evaluations:</Label>
                        <div className="grid gap-2">
                          {demoSavedIdeas.map((idea) => {
                            const statusColors = {
                              green: "border-l-[hsl(var(--traffic-green))] bg-[hsl(var(--traffic-green))]/5",
                              yellow: "border-l-[hsl(var(--traffic-yellow))] bg-[hsl(var(--traffic-yellow))]/5",
                              red: "border-l-[hsl(var(--traffic-red))] bg-[hsl(var(--traffic-red))]/5",
                            };
                            const statusIcons = {
                              green: <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />,
                              yellow: <AlertTriangle className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />,
                              red: <XCircle className="h-4 w-4 text-[hsl(var(--traffic-red))]" />,
                            };
                            return (
                              <button
                                key={idea.id}
                                onClick={() => loadDemoEvaluation(idea)}
                                className={`p-3 rounded-lg border-l-4 text-left transition-all hover:opacity-80 ${statusColors[idea.result.overallStatus]}`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-medium text-sm">{idea.name}</span>
                                  {statusIcons[idea.result.overallStatus]}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  Score: {idea.result.overallScore}/100
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Step 1: Choose what you are thinking about */}
          {step === 1 && (
            <Card className="border-t-4 border-t-accent animate-fade-up">
              <CardHeader>
                <CardTitle className="text-xl">What are you thinking about?</CardTitle>
                <CardDescription>Select the type of change you&apos;re considering</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-3">
                  {IDEA_CATEGORIES.map((category) => (
                    <button
                      key={category.value}
                      onClick={() => setFormData(prev => ({ ...prev, ideaCategory: category.value }))}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        formData.ideaCategory === category.value
                          ? "border-accent bg-accent/10"
                          : "border-border hover:border-accent/50 hover:bg-muted/50"
                      }`}
                    >
                      <div className="font-semibold text-foreground">{category.label}</div>
                      <div className="text-sm text-muted-foreground">{category.description}</div>
                    </button>
                  ))}
                </div>

                <div className="space-y-2 pt-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold">What exactly do you want to launch or change?</Label>
                    <div className="flex items-center gap-1">
                      <VoiceRecorder 
                        onTranscript={(text) => setFormData(prev => ({ 
                          ...prev, 
                          description: prev.description ? `${prev.description} ${text}` : text 
                        }))}
                      />
                      {formData.description && (
                        <TextToSpeech text={formData.description} />
                      )}
                    </div>
                  </div>
                  <Textarea
                    placeholder="Be specific—the more detail you give, the better our analysis. Example: We want to start offering Adult Day Services in Franklin County. We've had requests from 3 families and think there's demand..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    onClick={() => setStep(2)}
                    disabled={!canProceed()}
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    Continue
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Guided Questions */}
          {step === 2 && (
            <Card className="border-t-4 border-t-primary animate-fade-up">
              <CardHeader>
                <CardTitle className="text-xl">Tell us more about your situation</CardTitle>
                <CardDescription>These questions help us give you accurate, personalized guidance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>How many individuals would this affect in year one?</Label>
                  <Select
                    value={formData.individualsAffected}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, individualsAffected: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select number of individuals..." />
                    </SelectTrigger>
                    <SelectContent>
                      {INDIVIDUALS_AFFECTED.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>How many staff do you currently have for this service?</Label>
                  <Select
                    value={formData.staffCount}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, staffCount: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select staff count..." />
                    </SelectTrigger>
                    <SelectContent>
                      {STAFF_COUNT.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>What is your history with citations in this area?</Label>
                  <Select
                    value={formData.citationHistory}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, citationHistory: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select citation history..." />
                    </SelectTrigger>
                    <SelectContent>
                      {CITATION_HISTORY.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Do you already have policies and training that cover this type of service?</Label>
                  <Select
                    value={formData.policyStatus}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, policyStatus: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select policy status..." />
                    </SelectTrigger>
                    <SelectContent>
                      {POLICY_STATUS.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>What is your target timeframe to launch?</Label>
                  <Select
                    value={formData.timeline}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, timeline: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select timeline..." />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMELINE.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>What is your biggest fear about this idea? (Optional)</Label>
                    <div className="flex items-center gap-1">
                      <VoiceRecorder 
                        onTranscript={(text) => setFormData(prev => ({ 
                          ...prev, 
                          biggestFear: prev.biggestFear ? `${prev.biggestFear} ${text}` : text 
                        }))}
                      />
                      {formData.biggestFear && (
                        <TextToSpeech text={formData.biggestFear} />
                      )}
                    </div>
                  </div>
                  <Textarea
                    placeholder="What keeps you up at night about this change? What could go wrong?"
                    value={formData.biggestFear}
                    onChange={(e) => setFormData(prev => ({ ...prev, biggestFear: e.target.value }))}
                    rows={2}
                  />
                </div>

                <div className="flex justify-between pt-2">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!canProceed() || loading}
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Zap className="mr-2 h-4 w-4" />
                        Check My Idea
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Results */}
          {step === 3 && result && (
            <div className="space-y-8 animate-fade-up">
              {/* Navigation - Start New Evaluation */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    onClick={handleReset}
                    className="gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Start New Evaluation
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={handleEditEvaluation}
                    className="gap-2"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit & Re-evaluate
                  </Button>
                </div>
                {user && (
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/saved-ideas" className="gap-2">
                      <FolderOpen className="h-4 w-4" />
                      View Saved Ideas
                    </Link>
                  </Button>
                )}
              </div>

              {/* Demo indicator */}
              {isDemoMode && selectedDemoIdea && (
                <div className="flex items-center justify-center gap-2 p-3 bg-accent/10 rounded-lg border border-accent/30">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <span className="text-sm font-medium text-accent">
                    Viewing demo evaluation: {selectedDemoIdea.name}
                  </span>
                  <DemoDataBadge />
                </div>
              )}
              
              {/* Overall Score Card */}
              {(() => {
                const statusConfig = getStatusConfig(result.overallStatus);
                const StatusIcon = statusConfig.icon;
                return (
                  <Card className={`${statusConfig.bg} border-2 ${statusConfig.border}`}>
                    <CardContent className="pt-8 pb-8">
                      <div className="text-center">
                        <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${statusConfig.bg} border-4 ${statusConfig.border} mb-4`}>
                          <StatusIcon className={`h-12 w-12 ${statusConfig.color}`} />
                        </div>
                        <h2 className={`font-display text-3xl font-bold ${statusConfig.color} mb-2`}>
                          {statusConfig.label}
                        </h2>
                        <p className="text-muted-foreground mb-4">{statusConfig.message}</p>
                      </div>
                      <p className="text-center text-foreground mt-6 max-w-lg mx-auto text-lg">
                        {result.summary}
                      </p>
                    </CardContent>
                  </Card>
                );
              })()}

              {/* Dimension Scores - SCALE & 5S Framework */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-accent" />
                    Your Scores
                  </CardTitle>
                  <CardDescription>Based on SCALE & 5S frameworks: Structure, Compliance, Accountability, Leadership, Excellence</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {Object.entries(result.dimensions).map(([key, dim]) => {
                      const Icon = getDimensionIcon(key);
                      const scoreColor = dim.score >= 7 ? "text-[hsl(var(--traffic-green))]" : 
                                        dim.score >= 4 ? "text-[hsl(var(--traffic-yellow))]" : 
                                        "text-[hsl(var(--traffic-red))]";
                      const scoreBg = dim.score >= 7 ? "bg-[hsl(var(--traffic-green))]/10" : 
                                     dim.score >= 4 ? "bg-[hsl(var(--traffic-yellow))]/10" : 
                                     "bg-[hsl(var(--traffic-red))]/10";
                      return (
                        <div key={key} className={`p-4 rounded-lg ${scoreBg} border border-border`}>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center flex-shrink-0">
                                <Icon className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-foreground">
                                  {getDimensionLabel(key)}
                                </h4>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {dim.explanation}
                                </p>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <span className={`text-2xl font-bold ${scoreColor}`}>
                                {dim.score}/10
                              </span>
                              <p className={`text-xs font-medium ${scoreColor}`}>{dim.label}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Action Items - 3 Bullets */}
              <Card className="border-accent/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-accent" />
                    Before You Move Forward
                  </CardTitle>
                  <CardDescription>
                    Three things to address based on your situation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Fix First */}
                    <div className="flex gap-3 p-4 rounded-lg bg-[hsl(var(--traffic-red))]/5 border border-[hsl(var(--traffic-red))]/20">
                      <div className="w-8 h-8 rounded-full bg-[hsl(var(--traffic-red))]/20 flex items-center justify-center flex-shrink-0">
                        <AlertTriangle className="h-4 w-4 text-[hsl(var(--traffic-red))]" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Fix First: {result.actionItems.fixFirst.title}</h4>
                        <p className="text-sm text-muted-foreground">{result.actionItems.fixFirst.description}</p>
                      </div>
                    </div>

                    {/* Monitoring Step */}
                    <div className="flex gap-3 p-4 rounded-lg bg-[hsl(var(--traffic-yellow))]/5 border border-[hsl(var(--traffic-yellow))]/20">
                      <div className="w-8 h-8 rounded-full bg-[hsl(var(--traffic-yellow))]/20 flex items-center justify-center flex-shrink-0">
                        <Clock className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Add Monitoring: {result.actionItems.monitoringStep.title}</h4>
                        <p className="text-sm text-muted-foreground">{result.actionItems.monitoringStep.description}</p>
                      </div>
                    </div>

                    {/* Training Gap */}
                    <div className="flex gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <GraduationCap className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">Close Gap: {result.actionItems.trainingGap.title}</h4>
                        <p className="text-sm text-muted-foreground">{result.actionItems.trainingGap.description}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Save Idea Card */}
              <Card className="border-accent/30">
                <CardContent className="py-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground flex items-center gap-2">
                        <Save className="h-5 w-5 text-accent" />
                        Save This Evaluation
                      </h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {user ? "Save to your dashboard to track and compare later" : "Sign in to save your evaluations"}
                      </p>
                    </div>
                    {user ? (
                      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                        {!isSaved ? (
                          <>
                            <Input
                              placeholder="Name this idea..."
                              value={ideaName}
                              onChange={(e) => setIdeaName(e.target.value)}
                              className="sm:w-48"
                            />
                            <Button 
                              onClick={handleSaveIdea}
                              disabled={saving || !ideaName.trim()}
                              className="bg-accent text-accent-foreground hover:bg-accent/90"
                            >
                              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                              Save
                            </Button>
                          </>
                        ) : (
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                            <span className="text-sm text-[hsl(var(--traffic-green))] font-medium">Saved!</span>
                            <Button variant="outline" size="sm" asChild>
                              <Link to="/saved-ideas">
                                <FolderOpen className="h-4 w-4 mr-2" />
                                View All Ideas
                              </Link>
                            </Button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <Button variant="outline" asChild>
                        <Link to="/auth">Sign In to Save</Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* CTA Section */}
              <Card className="bg-gradient-hero text-primary-foreground">
                <CardContent className="py-8">
                  <div className="text-center">
                    <Heart className="h-12 w-12 mx-auto mb-4 text-accent" />
                    <h3 className="font-display text-2xl font-bold mb-2">
                      Ready to Make This Idea Work?
                    </h3>
                    <p className="text-primary-foreground/80 mb-6 max-w-md mx-auto">
                      Get expert guidance tailored to your agency&apos;s specific situation.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Button 
                        asChild 
                        className="bg-accent text-accent-foreground hover:bg-accent/90"
                      >
                        <a href="https://focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                          <Phone className="mr-2 h-4 w-4" />
                          Book a Compliance Strategy Session
                        </a>
                      </Button>
                      <Button 
                        asChild
                        variant="outline"
                        className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                      >
                        <a href="/resources">
                          <Download className="mr-2 h-4 w-4" />
                          Download Monitoring Checklist
                        </a>
                      </Button>
                    </div>
                    <div className="mt-4">
                      <Button 
                        asChild
                        variant="link"
                        className="text-primary-foreground/70 hover:text-primary-foreground"
                      >
                        <a href="https://focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                          <GraduationCap className="mr-2 h-4 w-4" />
                          View courses that address this gap
                        </a>
                      </Button>
                    </div>
                    <div className="mt-6 pt-6 border-t border-primary-foreground/20">
                      <Button 
                        variant="ghost" 
                        onClick={handleReset}
                        className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
                      >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Evaluate Another Idea
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
