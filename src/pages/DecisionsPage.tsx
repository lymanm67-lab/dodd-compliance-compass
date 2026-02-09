import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo, demoDecisionEvaluations } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import {
  IdeaInput,
  IdeaEvaluationResult,
  StatusColor,
  CapacityRating,
  RiskRating,
  serviceTypes,
} from "@/complianceModels";
import {
  Lightbulb,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Target,
  Shield,
  Users,
  FileText,
  DollarSign,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { TextToSpeech } from "@/components/TextToSpeech";

const ratingOptions: { value: RiskRating | CapacityRating; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export default function DecisionsPage() {
  const { isDemoMode, demoDataCleared } = useDemo();
  const { settings } = useDemoSettings();
  const [storedEvaluations, setSavedEvaluations] = useLocalStorage<IdeaEvaluationResult[]>("ideaEvaluations", []);
  
  // Use demo data when demo mode is active, not cleared, and no stored data
  const shouldUseDemoData = isDemoMode && !demoDataCleared && storedEvaluations.length === 0;
  const savedEvaluations = shouldUseDemoData ? demoDecisionEvaluations : storedEvaluations;
  
  const [step, setStep] = useState(1);
  const [result, setResult] = useState<IdeaEvaluationResult | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  
  const [formData, setFormData] = useState<Partial<IdeaInput>>({
    name: "",
    description: "",
    serviceType: "",
    countiesServed: "",
    payorMix: "",
    expectedStaffNeeded: 0,
    currentComplianceRisk: undefined,
    currentStaffCapacity: undefined,
    documentationConfidence: undefined,
    trainingRisk: undefined,
    revenuePotential: undefined,
  });

  const totalSteps = 3;

  const canProceed = () => {
    if (step === 1) {
      return formData.name && formData.description && formData.serviceType;
    }
    if (step === 2) {
      return formData.countiesServed && formData.payorMix && (formData.expectedStaffNeeded ?? 0) > 0;
    }
    if (step === 3) {
      return (
        formData.currentComplianceRisk &&
        formData.currentStaffCapacity &&
        formData.documentationConfidence &&
        formData.trainingRisk &&
        formData.revenuePotential
      );
    }
    return false;
  };

  const evaluateIdea = (): IdeaEvaluationResult => {
    const id = crypto.randomUUID();
    
    // Simple scoring algorithm
    let score = 50;
    const keyPoints: string[] = [];

    // Compliance risk impact
    if (formData.currentComplianceRisk === "high") {
      score -= 20;
      keyPoints.push("High current compliance risk increases implementation complexity");
    } else if (formData.currentComplianceRisk === "low") {
      score += 10;
      keyPoints.push("Low compliance risk provides a stable foundation");
    }

    // Staff capacity impact
    if (formData.currentStaffCapacity === "low") {
      score -= 15;
      keyPoints.push("Limited staff capacity may strain operations");
    } else if (formData.currentStaffCapacity === "high") {
      score += 10;
      keyPoints.push("Strong staff capacity supports expansion");
    }

    // Documentation confidence
    if (formData.documentationConfidence === "low") {
      score -= 15;
      keyPoints.push("Documentation systems need strengthening before expansion");
    } else if (formData.documentationConfidence === "high") {
      score += 10;
      keyPoints.push("Strong documentation practices reduce survey risk");
    }

    // Training risk
    if (formData.trainingRisk === "high") {
      score -= 10;
      keyPoints.push("Significant training investment will be required");
    }

    // Revenue potential bonus
    if (formData.revenuePotential === "high") {
      score += 15;
      keyPoints.push("High revenue potential justifies the investment");
    } else if (formData.revenuePotential === "low") {
      score -= 5;
      keyPoints.push("Limited revenue potential - consider ROI carefully");
    }

    // Staff needed impact
    if ((formData.expectedStaffNeeded ?? 0) > 5) {
      score -= 10;
      keyPoints.push("Large staffing requirement increases complexity");
    }

    // Determine color
    let overallColor: StatusColor;
    let summary: string;

    if (score >= 60) {
      overallColor = "green";
      summary = "This idea shows strong potential with manageable risks. Consider moving forward with careful planning.";
    } else if (score >= 40) {
      overallColor = "yellow";
      summary = "This idea has merit but requires addressing some key concerns before implementation.";
    } else {
      overallColor = "red";
      summary = "Significant risks identified. Consider postponing or substantially modifying this initiative.";
    }

    return {
      ideaId: id,
      overallColor,
      summary,
      keyPoints: keyPoints.slice(0, 5),
    };
  };

  const handleSubmit = () => {
    const evaluation = evaluateIdea();
    setResult(evaluation);
    setSavedEvaluations(prev => [evaluation, ...prev]);
    setStep(4);
  };

  const handleReset = () => {
    setStep(1);
    setResult(null);
    setFormData({
      name: "",
      description: "",
      serviceType: "",
      countiesServed: "",
      payorMix: "",
      expectedStaffNeeded: 0,
      currentComplianceRisk: undefined,
      currentStaffCapacity: undefined,
      documentationConfidence: undefined,
      trainingRisk: undefined,
      revenuePotential: undefined,
    });
  };

  const getStatusConfig = (status: StatusColor) => {
    switch (status) {
      case "green":
        return { icon: CheckCircle2, color: "text-traffic-green", bg: "bg-traffic-green/10", label: "Proceed" };
      case "yellow":
        return { icon: AlertTriangle, color: "text-traffic-yellow", bg: "bg-traffic-yellow/10", label: "Caution" };
      case "red":
        return { icon: XCircle, color: "text-traffic-red", bg: "bg-traffic-red/10", label: "Reconsider" };
    }
  };

  return (
    <Layout>
      <PageSEOConfig page="decisions" />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-3xl">
          {/* Demo Mode Activation Tip */}
          <DemoModeActivationTip
            description="sample decision evaluations and outcomes"
            className="mb-6"
          />

          {/* Demo Data Indicator */}
          <DemoDataIndicator 
            show={isDemoMode} 
            label="Viewing sample decision evaluations"
            clearedLabel="Demo mode active — Load sample evaluations to explore"
            className="mb-6"
          />
          
          {/* Previous Evaluations Quick Access */}
          {savedEvaluations.length > 0 && step < 4 && (
            <Card className="mb-6 border-muted">
              <CardContent className="py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {savedEvaluations.length} previous evaluation{savedEvaluations.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setShowHistory(!showHistory)}
                  >
                    {showHistory ? 'Hide' : 'View'} History
                  </Button>
                </div>
                {showHistory && (
                  <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                    {savedEvaluations.map((eval_item, idx) => {
                      const config = getStatusConfig(eval_item.overallColor);
                      return (
                        <div key={eval_item.ideaId || idx} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                          <config.icon className={cn("h-4 w-4", config.color)} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{(eval_item as any).name || `Decision ${idx + 1}`}</p>
                            <p className="text-xs text-muted-foreground">{(eval_item as any).serviceType || 'Evaluation'}</p>
                          </div>
                          <Badge variant="outline" className={cn("text-xs", config.color)}>{config.label}</Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          
          {step < 4 && (
            <>
              {/* Header */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-4">
                  <Lightbulb className="h-8 w-8 text-gold" />
                </div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">
                  Decision Tool
                </h1>
                <p className="text-muted-foreground mt-1 max-w-md mx-auto">
                  Before you commit, let's find out:
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
                  <Badge variant="outline" className="bg-traffic-red/10 text-traffic-red border-traffic-red/30 px-4 py-2">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Could this get you cited, broke, or burned out?
                  </Badge>
                  <Badge variant="outline" className="bg-traffic-green/10 text-traffic-green border-traffic-green/30 px-4 py-2">
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Could this increase revenue and quality of care?
                  </Badge>
                </div>
              </div>

              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Step {step} of {totalSteps}</span>
                </div>
                <Progress value={(step / totalSteps) * 100} className="h-2" />
              </div>
            </>
          )}

          {/* Step 1: Basic Info */}
          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-gold" />
                  Describe Your Idea
                </CardTitle>
                <CardDescription>What are you considering?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Name of Initiative *</Label>
                  <Input
                    placeholder="e.g., Adult Day Services Expansion"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Type *</Label>
                  <Select
                    value={formData.serviceType}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, serviceType: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type..." />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Description *</Label>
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
                    placeholder="Describe what you're planning..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                  />
                </div>

                <div className="flex justify-end">
                  <Button onClick={() => setStep(2)} disabled={!canProceed()} className="bg-gold text-navy hover:bg-gold/90">
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Operational Details */}
          {step === 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-gold" />
                  Operational Details
                </CardTitle>
                <CardDescription>Tell us about the scope</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Counties Served *</Label>
                  <Input
                    placeholder="e.g., Franklin, Delaware, Licking"
                    value={formData.countiesServed}
                    onChange={(e) => setFormData(prev => ({ ...prev, countiesServed: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Payor Mix Summary *</Label>
                  <Input
                    placeholder="e.g., 80% Medicaid, 15% Private Pay, 5% Grant"
                    value={formData.payorMix}
                    onChange={(e) => setFormData(prev => ({ ...prev, payorMix: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Expected Staff Needed *</Label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Number of new staff"
                    value={formData.expectedStaffNeeded || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, expectedStaffNeeded: parseInt(e.target.value) || 0 }))}
                  />
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button onClick={() => setStep(3)} disabled={!canProceed()} className="bg-gold text-navy hover:bg-gold/90">
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Risk Assessment */}
          {step === 3 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-gold" />
                  Risk & Capacity Assessment
                </CardTitle>
                <CardDescription>Be honest - this helps us give accurate advice</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { key: "currentComplianceRisk", label: "Current Compliance Risk Level", icon: Shield },
                  { key: "currentStaffCapacity", label: "Current Staff Capacity", icon: Users },
                  { key: "documentationConfidence", label: "Documentation Confidence", icon: FileText },
                  { key: "trainingRisk", label: "Training Requirements Risk", icon: Target },
                  { key: "revenuePotential", label: "Revenue Potential", icon: DollarSign },
                ].map(field => (
                  <div key={field.key} className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <field.icon className="h-4 w-4 text-muted-foreground" />
                      {field.label} *
                    </Label>
                    <Select
                      value={(formData as any)[field.key] || ""}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, [field.key]: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        {ratingOptions.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}

                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={() => setStep(2)}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button onClick={handleSubmit} disabled={!canProceed()} className="bg-gold text-navy hover:bg-gold/90">
                    Evaluate <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Results */}
          {step === 4 && result && (
            <div className="space-y-6">
              {/* Risk vs Opportunity Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className={result.overallColor === "red" ? "border-traffic-red/50 bg-traffic-red/5" : "border-muted"}>
                  <CardContent className="py-4">
                    <div className="flex items-center gap-3 mb-2">
                      <AlertTriangle className={cn("h-5 w-5", result.overallColor === "red" ? "text-traffic-red" : "text-muted-foreground")} />
                      <span className="font-semibold text-foreground">Risk Assessment</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {result.overallColor === "red" 
                        ? "This idea is likely to get you cited, financially strained, or burned out."
                        : result.overallColor === "yellow"
                        ? "Some risk factors need attention before moving forward."
                        : "Risk factors are manageable with proper planning."}
                    </p>
                  </CardContent>
                </Card>
                <Card className={result.overallColor === "green" ? "border-traffic-green/50 bg-traffic-green/5" : "border-muted"}>
                  <CardContent className="py-4">
                    <div className="flex items-center gap-3 mb-2">
                      <DollarSign className={cn("h-5 w-5", result.overallColor === "green" ? "text-traffic-green" : "text-muted-foreground")} />
                      <span className="font-semibold text-foreground">Opportunity Assessment</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {result.overallColor === "green" 
                        ? "This idea is likely to increase revenue and quality of care."
                        : result.overallColor === "yellow"
                        ? "Potential exists but requires addressing concerns first."
                        : "Opportunity may not justify the current risks."}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className={cn("border-2", getStatusConfig(result.overallColor).bg)}>
                <CardContent className="py-8 text-center">
                  {(() => {
                    const config = getStatusConfig(result.overallColor);
                    const StatusIcon = config.icon;
                    return (
                      <>
                        <StatusIcon className={cn("h-16 w-16 mx-auto mb-4", config.color)} />
                        <Badge className={cn("text-lg px-4 py-1 mb-4", config.bg, config.color)}>
                          {config.label}
                        </Badge>
                        <h2 className="text-2xl font-display font-bold text-foreground mb-2">
                          {formData.name}
                        </h2>
                        <p className="text-muted-foreground max-w-md mx-auto">
                          {result.summary}
                        </p>
                      </>
                    );
                  })()}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Key Considerations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {result.keyPoints.map((point, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-navy/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-bold text-navy">{index + 1}</span>
                        </div>
                        <span className="text-foreground">{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-muted/30">
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground text-center">
                    <strong className="text-foreground">Remember:</strong> This tool helps you think through decisions — 
                    it doesn't replace expert advice. Consider discussing yellow or red results with your compliance advisor.
                  </p>
                </CardContent>
              </Card>

              <div className="flex justify-center">
                <Button onClick={handleReset} variant="outline">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Evaluate Another Idea
                </Button>
              </div>

              {/* Mindset Framework CTA */}
              <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-accent/30">
                <CardContent className="py-6">
                  <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
                    <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                      <Target className="h-6 w-6 text-accent" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-1">Feeling Stuck in "I CAN'T" Thinking?</h3>
                      <p className="text-sm text-muted-foreground">
                        Learn the I CAN'T to I WILL framework to transform your agency mindset and break free from stuck patterns.
                      </p>
                    </div>
                    <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent/10">
                      <a href="/mindset">
                        Learn the Framework <ArrowRight className="ml-2 h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
