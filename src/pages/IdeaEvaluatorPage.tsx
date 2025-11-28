import { useState } from "react";
import { Link } from "react-router-dom";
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
import { toast } from "sonner";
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
  Settings,
  Clock,
  Phone,
  Download,
  GraduationCap,
  ClipboardCheck,
  Sparkles,
  Target,
  Shield,
  Zap
} from "lucide-react";

interface EvaluationResult {
  overallStatus: "green" | "yellow" | "red";
  overallScore: number;
  summary: string;
  dimensions: {
    complianceRisk: { score: number; label: string; explanation: string };
    documentationLoad: { score: number; label: string; explanation: string };
    financialPotential: { score: number; label: string; explanation: string };
    operationalComplexity: { score: number; label: string; explanation: string };
    timelineReality: { score: number; label: string; explanation: string };
  };
  gotchas: Array<{ title: string; description: string }>;
  nextStep: {
    action: string;
    title: string;
    description: string;
  };
}

const IDEA_TYPES = [
  { value: "new_service", label: "Launch a New Service Line" },
  { value: "new_hire", label: "Hire for a New Role" },
  { value: "expand_program", label: "Expand an Existing Program" },
  { value: "new_facility", label: "Open a New Facility/Location" },
  { value: "technology", label: "Implement New Technology" },
  { value: "other", label: "Other Change" },
];

const STAFFING_LEVELS = [
  { value: "1-5", label: "1-5 employees" },
  { value: "6-15", label: "6-15 employees" },
  { value: "16-30", label: "16-30 employees" },
  { value: "31-50", label: "31-50 employees" },
  { value: "50+", label: "50+ employees" },
];

const COMPLIANCE_HISTORY = [
  { value: "clean", label: "Clean - No citations in past 2 years" },
  { value: "minor", label: "Minor - A few small citations, all corrected" },
  { value: "moderate", label: "Moderate - Some recurring issues" },
  { value: "major", label: "Major - Significant citations or ongoing concerns" },
];

const STAFF_CAPACITY = [
  { value: "stretched", label: "Stretched thin - staff is maxed out" },
  { value: "adequate", label: "Adequate - can handle current load" },
  { value: "room", label: "Room to grow - have capacity for more" },
];

export default function IdeaEvaluatorPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  
  const [formData, setFormData] = useState({
    ideaType: "",
    description: "",
    countiesServed: "",
    staffingLevel: "",
    payorMix: "",
    complianceHistory: "",
    staffCapacity: "",
    openCitations: "",
  });

  const totalSteps = 3;
  const progressPercent = (step / totalSteps) * 100;

  const canProceed = () => {
    if (step === 1) {
      return formData.ideaType && formData.description.trim().length >= 20;
    }
    if (step === 2) {
      return formData.countiesServed && formData.staffingLevel && formData.payorMix;
    }
    if (step === 3) {
      return formData.complianceHistory && formData.staffCapacity;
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
      setStep(4);
    } catch (err: any) {
      console.error("Evaluation error:", err);
      toast.error("Failed to evaluate your idea. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setResult(null);
    setFormData({
      ideaType: "",
      description: "",
      countiesServed: "",
      staffingLevel: "",
      payorMix: "",
      complianceHistory: "",
      staffCapacity: "",
      openCitations: "",
    });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "green":
        return {
          icon: CheckCircle2,
          color: "text-[hsl(var(--traffic-green))]",
          bg: "bg-[hsl(var(--traffic-green))]/10",
          border: "border-[hsl(var(--traffic-green))]/30",
          label: "Go For It!",
          message: "This idea looks promising with manageable risk.",
        };
      case "yellow":
        return {
          icon: AlertTriangle,
          color: "text-[hsl(var(--traffic-yellow))]",
          bg: "bg-[hsl(var(--traffic-yellow))]/10",
          border: "border-[hsl(var(--traffic-yellow))]/30",
          label: "Proceed With Caution",
          message: "This idea has potential but needs careful planning.",
        };
      case "red":
        return {
          icon: XCircle,
          color: "text-[hsl(var(--traffic-red))]",
          bg: "bg-[hsl(var(--traffic-red))]/10",
          border: "border-[hsl(var(--traffic-red))]/30",
          label: "Reconsider",
          message: "Significant risks detected. Consider alternatives.",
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
      case "documentationLoad": return FileText;
      case "financialPotential": return DollarSign;
      case "operationalComplexity": return Settings;
      case "timelineReality": return Clock;
      default: return Target;
    }
  };

  const getDimensionLabel = (dimension: string) => {
    switch (dimension) {
      case "complianceRisk": return "Compliance Risk";
      case "documentationLoad": return "Documentation & Training Load";
      case "financialPotential": return "Financial Potential";
      case "operationalComplexity": return "Operational Complexity";
      case "timelineReality": return "Timeline & Staffing Reality";
      default: return dimension;
    }
  };

  const getNextStepConfig = (action: string) => {
    switch (action) {
      case "strategy_call":
        return {
          icon: Phone,
          href: "https://focuseddrivencompliance.com",
          buttonText: "Book a Strategy Call",
        };
      case "checklist":
        return {
          icon: Download,
          href: "/resources",
          buttonText: "Download Checklist",
        };
      case "course":
        return {
          icon: GraduationCap,
          href: "https://focuseddrivencompliance.com",
          buttonText: "Explore Training",
        };
      case "snapshot":
        return {
          icon: ClipboardCheck,
          href: "/snapshot",
          buttonText: "Take Compliance Snapshot",
        };
      default:
        return {
          icon: ArrowRight,
          href: "https://focuseddrivencompliance.com",
          buttonText: "Learn More",
        };
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-3xl">
          
          {step < 4 && (
            <>
              {/* Hero Section */}
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-accent to-accent/60 mb-6 shadow-gold">
                  <Lightbulb className="h-10 w-10 text-accent-foreground" />
                </div>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
                  DODD Idea Evaluator
                </h1>
                <p className="text-muted-foreground max-w-xl mx-auto">
                  Will your new program, hire, or expansion keep you compliant and profitable—or 
                  put your license at risk? Find out in 2 minutes.
                </p>
              </div>

              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Step {step} of {totalSteps}</span>
                  <span className="text-muted-foreground">{Math.round(progressPercent)}% complete</span>
                </div>
                <Progress value={progressPercent} className="h-2" />
              </div>
            </>
          )}

          {/* Step 1: What's Your Idea */}
          {step === 1 && (
            <Card className="border-t-4 border-t-accent animate-fade-up">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <CardTitle>What Are You Considering?</CardTitle>
                    <CardDescription>Tell us about the change you're evaluating</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Type of Change</Label>
                  <Select
                    value={formData.ideaType}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, ideaType: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select the type of change..." />
                    </SelectTrigger>
                    <SelectContent>
                      {IDEA_TYPES.map(t => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Describe Your Idea</Label>
                  <Textarea
                    placeholder="Example: We want to start offering Adult Day Services in Franklin County. We've had requests from 3 families and think there's demand..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground">
                    Be specific—the more detail, the better our analysis.
                  </p>
                </div>

                <div className="flex justify-end">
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

          {/* Step 2: Your Agency Profile */}
          {step === 2 && (
            <Card className="border-t-4 border-t-primary animate-fade-up">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Your Agency Profile</CardTitle>
                    <CardDescription>Help us understand your current situation</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Counties Served</Label>
                  <Input
                    placeholder="e.g., Franklin, Delaware, Licking"
                    value={formData.countiesServed}
                    onChange={(e) => setFormData(prev => ({ ...prev, countiesServed: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Current Staffing Level</Label>
                  <Select
                    value={formData.staffingLevel}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, staffingLevel: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select staffing level..." />
                    </SelectTrigger>
                    <SelectContent>
                      {STAFFING_LEVELS.map(s => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Payor Mix</Label>
                  <Input
                    placeholder="e.g., 80% Medicaid, 15% Private Pay, 5% Grant"
                    value={formData.payorMix}
                    onChange={(e) => setFormData(prev => ({ ...prev, payorMix: e.target.value }))}
                  />
                  <p className="text-xs text-muted-foreground">
                    Approximate percentages are fine
                  </p>
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    onClick={() => setStep(3)}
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

          {/* Step 3: Compliance & Capacity */}
          {step === 3 && (
            <Card className="border-t-4 border-t-[hsl(var(--traffic-green))] animate-fade-up">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                  </div>
                  <div>
                    <CardTitle>Compliance & Capacity</CardTitle>
                    <CardDescription>Be honest—this helps us give accurate advice</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Compliance History</Label>
                  <Select
                    value={formData.complianceHistory}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, complianceHistory: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select compliance history..." />
                    </SelectTrigger>
                    <SelectContent>
                      {COMPLIANCE_HISTORY.map(c => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Staff Capacity</Label>
                  <Select
                    value={formData.staffCapacity}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, staffCapacity: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select staff capacity..." />
                    </SelectTrigger>
                    <SelectContent>
                      {STAFF_CAPACITY.map(c => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Open Citations or Issues (Optional)</Label>
                  <Textarea
                    placeholder="Any current citations, MUI investigations, or compliance issues we should factor in..."
                    value={formData.openCitations}
                    onChange={(e) => setFormData(prev => ({ ...prev, openCitations: e.target.value }))}
                    rows={2}
                  />
                  <p className="text-xs text-muted-foreground">
                    Be honest—this helps us give you more accurate guidance
                  </p>
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep(2)}>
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
                        Evaluate My Idea
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Results */}
          {step === 4 && result && (
            <div className="space-y-8 animate-fade-up">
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
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-sm text-muted-foreground">Overall Score:</span>
                          <span className={`text-2xl font-bold ${statusConfig.color}`}>
                            {result.overallScore}/10
                          </span>
                        </div>
                      </div>
                      <p className="text-center text-foreground mt-6 max-w-lg mx-auto">
                        {result.summary}
                      </p>
                    </CardContent>
                  </Card>
                );
              })()}

              {/* Dimension Scores */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-accent" />
                    Detailed Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {Object.entries(result.dimensions).map(([key, dim]) => {
                      const Icon = getDimensionIcon(key);
                      const scoreColor = dim.score >= 7 ? "text-[hsl(var(--traffic-green))]" : 
                                        dim.score >= 4 ? "text-[hsl(var(--traffic-yellow))]" : 
                                        "text-[hsl(var(--traffic-red))]";
                      return (
                        <div key={key} className="p-4 rounded-lg bg-muted/50 border border-border">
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
                              <span className={`text-xl font-bold ${scoreColor}`}>
                                {dim.score}/10
                              </span>
                              <p className={`text-xs ${scoreColor}`}>{dim.label}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Gotchas */}
              <Card className="border-[hsl(var(--traffic-yellow))]/30 bg-[hsl(var(--traffic-yellow))]/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-[hsl(var(--traffic-yellow))]">
                    <AlertTriangle className="h-5 w-5" />
                    Watch Out For These
                  </CardTitle>
                  <CardDescription>
                    Things agencies often miss before making this kind of change
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {result.gotchas.map((gotcha, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-[hsl(var(--traffic-yellow))]/20 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-[hsl(var(--traffic-yellow))]">{i + 1}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground">{gotcha.title}</h4>
                          <p className="text-sm text-muted-foreground">{gotcha.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Next Step CTA */}
              {(() => {
                const nextStepConfig = getNextStepConfig(result.nextStep.action);
                const NextStepIcon = nextStepConfig.icon;
                return (
                  <Card className="bg-gradient-hero text-primary-foreground">
                    <CardContent className="py-8">
                      <div className="text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-foreground/20 mb-4">
                          <NextStepIcon className="h-8 w-8 text-primary-foreground" />
                        </div>
                        <h3 className="font-display text-2xl font-bold mb-2">
                          {result.nextStep.title}
                        </h3>
                        <p className="text-primary-foreground/80 mb-6 max-w-md mx-auto">
                          {result.nextStep.description}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                          <Button 
                            asChild 
                            className="bg-accent text-accent-foreground hover:bg-accent/90"
                          >
                            <a href={nextStepConfig.href} target="_blank" rel="noopener noreferrer">
                              {nextStepConfig.buttonText}
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </a>
                          </Button>
                          <Button 
                            variant="outline" 
                            onClick={handleReset}
                            className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                          >
                            Evaluate Another Idea
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })()}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
