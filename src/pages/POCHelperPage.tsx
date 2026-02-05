import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Layout } from "@/components/Layout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { FeatureGate } from "@/components/FeatureGate";
import { GenericPOCTemplate } from "@/components/GenericPOCTemplate";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { TextToSpeech } from "@/components/TextToSpeech";
import { POCHelperTTSInstructions } from "@/components/POCHelperTTSInstructions";
import { PageTourHeader } from "@/components/PageTourHeader";
import { useDemo, demoPOCTemplates } from "@/contexts/DemoContext";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { HowToSchema } from "@/components/seo/StructuredData";
import {
  AlertCircle,
  Plus,
  FileText,
  Trash2,
  Edit,
  Download,
  Sparkles,
  Loader2,
  CheckCircle2,
  Clock,
  Send,
  FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { DemoModeBanner } from "@/components/DemoModeBanner";
import { toast as sonnerToast } from "sonner";
import { format, parseISO } from "date-fns";

interface POCTemplate {
  id: string;
  title: string;
  citationType: string;
  citationDescription: string;
  rootCause: string;
  correctiveAction: string;
  responsibleParty: string;
  targetDate: string;
  verificationMethod: string;
  status: "draft" | "submitted" | "approved" | "implemented";
  createdAt: string;
  updatedAt: string;
}

const citationTypes = [
  "Documentation Deficiency",
  "Training Requirement",
  "Health & Safety",
  "Rights Violation",
  "Medication Administration",
  "ISP Implementation",
  "Incident Reporting",
  "Staff Supervision",
  "Environmental",
  "Other",
];

const suggestedLanguage: Record<string, { rootCause: string[]; correctiveAction: string[]; verification: string[] }> = {
  "Documentation Deficiency": {
    rootCause: [
      "Staff were not adequately trained on documentation requirements",
      "Documentation system lacked clear prompts for required fields",
      "High caseload impacted ability to complete timely documentation",
    ],
    correctiveAction: [
      "Implement weekly documentation audits by supervisors",
      "Provide targeted training on documentation requirements",
      "Revise documentation forms to include all required elements",
    ],
    verification: [
      "Monthly review of randomly selected documentation samples",
      "Quarterly supervisor audits with documented findings",
      "Annual competency assessment for all staff",
    ],
  },
  "Training Requirement": {
    rootCause: [
      "Training tracking system did not provide adequate advance notice",
      "Staff schedules conflicted with available training sessions",
      "Agency lacked sufficient trainers to meet demand",
    ],
    correctiveAction: [
      "Implement 60/30/15 day training expiration alerts",
      "Schedule monthly training sessions to ensure availability",
      "Cross-train additional staff as certified trainers",
    ],
    verification: [
      "Monthly training compliance reports reviewed by HR",
      "Real-time dashboard monitoring of training status",
      "Quarterly analysis of training completion rates",
    ],
  },
};

const statusConfig = {
  draft: { label: "Draft", color: "bg-gray-500" },
  submitted: { label: "Submitted", color: "bg-blue-500" },
  approved: { label: "Approved", color: "bg-green-500" },
  implemented: { label: "Implemented", color: "bg-purple-500" },
};

export default function POCHelperPage() {
  const [storedPocs, setStoredPocs] = useLocalStorage<POCTemplate[]>("pocTemplates", []);
  const [showCreate, setShowCreate] = useState(false);
  const [editingPoc, setEditingPoc] = useState<POCTemplate | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { isDemoMode, enableDemoMode, disableDemoMode, demoData } = useDemo();

  const handleDemoToggle = (enabled: boolean) => {
    if (enabled) {
      enableDemoMode();
      sonnerToast.success("Demo mode activated with sample POC data");
    } else {
      disableDemoMode();
    }
  };

  // Use demo data when in demo mode
  const pocs = isDemoMode 
    ? demoPOCTemplates
    : storedPocs;
  
  const setPocs = (updater: POCTemplate[] | ((prev: POCTemplate[]) => POCTemplate[])) => {
    if (typeof updater === 'function') {
      setStoredPocs(updater);
    } else {
      setStoredPocs(updater);
    }
  };
  
  const [formData, setFormData] = useState<Partial<POCTemplate>>({
    title: "",
    citationType: "",
    citationDescription: "",
    rootCause: "",
    correctiveAction: "",
    responsibleParty: "",
    targetDate: "",
    verificationMethod: "",
    status: "draft",
  });

  const resetForm = () => {
    setFormData({
      title: "",
      citationType: "",
      citationDescription: "",
      rootCause: "",
      correctiveAction: "",
      responsibleParty: "",
      targetDate: "",
      verificationMethod: "",
      status: "draft",
    });
    setEditingPoc(null);
  };

  const handleSave = () => {
    if (!formData.title || !formData.citationType || !formData.citationDescription) {
      toast({
        title: "Missing information",
        description: "Please fill in the required fields",
        variant: "destructive",
      });
      return;
    }

    if (editingPoc) {
      setPocs(prev => prev.map(p => p.id === editingPoc.id ? {
        ...p,
        ...formData,
        updatedAt: new Date().toISOString(),
      } as POCTemplate : p));
      toast({ title: "POC updated" });
    } else {
      const newPoc: POCTemplate = {
        id: crypto.randomUUID(),
        ...formData as any,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setPocs(prev => [newPoc, ...prev]);
      toast({ title: "POC created" });
    }

    setShowCreate(false);
    resetForm();
  };

  const handleEdit = (poc: POCTemplate) => {
    setEditingPoc(poc);
    setFormData(poc);
    setShowCreate(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this Plan of Correction?")) {
      setPocs(prev => prev.filter(p => p.id !== id));
      toast({ title: "POC deleted" });
    }
  };

  const handleAISuggestion = async () => {
    if (!formData.citationType || !formData.citationDescription) {
      toast({
        title: "Enter citation details first",
        description: "Please select a citation type and describe the issue",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          type: "chat",
          messages: [{
            role: "user",
            content: `I need help drafting a Plan of Correction for an Ohio DODD citation.

Citation Type: ${formData.citationType}
Citation Description: ${formData.citationDescription}

Please provide:
1. A likely root cause analysis (2-3 sentences)
2. Specific corrective action steps (3-4 bullet points)
3. Verification methods to ensure sustained compliance (2-3 bullet points)

Format your response with clear headings: ROOT CAUSE, CORRECTIVE ACTIONS, VERIFICATION METHODS`
          }],
        },
      });

      if (error) throw error;

      // Parse the AI response and populate fields
      const content = data.content;
      
      // Extract sections (basic parsing)
      const rootCauseMatch = content.match(/ROOT CAUSE[:\s]*([\s\S]*?)(?=CORRECTIVE|$)/i);
      const correctiveMatch = content.match(/CORRECTIVE ACTION[S]?[:\s]*([\s\S]*?)(?=VERIFICATION|$)/i);
      const verificationMatch = content.match(/VERIFICATION[:\s]*([\s\S]*?)$/i);

      setFormData(prev => ({
        ...prev,
        rootCause: rootCauseMatch?.[1]?.trim() || prev.rootCause,
        correctiveAction: correctiveMatch?.[1]?.trim() || prev.correctiveAction,
        verificationMethod: verificationMatch?.[1]?.trim() || prev.verificationMethod,
      }));

      toast({ title: "AI suggestions added", description: "Review and edit as needed." });
    } catch (error: any) {
      console.error("AI suggestion error:", error);
      toast({
        title: "Error",
        description: "Failed to generate suggestions. Try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const suggestions = formData.citationType ? suggestedLanguage[formData.citationType] : null;

  const exportPOC = (poc: POCTemplate) => {
    const content = `
PLAN OF CORRECTION

Title: ${poc.title}
Date: ${format(parseISO(poc.createdAt), "MMMM d, yyyy")}
Status: ${statusConfig[poc.status].label}

CITATION TYPE
${poc.citationType}

CITATION DESCRIPTION
${poc.citationDescription}

ROOT CAUSE ANALYSIS
${poc.rootCause}

CORRECTIVE ACTION
${poc.correctiveAction}

RESPONSIBLE PARTY
${poc.responsibleParty}

TARGET DATE
${poc.targetDate ? format(parseISO(poc.targetDate), "MMMM d, yyyy") : "Not set"}

VERIFICATION METHOD
${poc.verificationMethod}
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `POC_${poc.title.replace(/\s+/g, "_")}_${format(new Date(), "yyyy-MM-dd")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pocSteps = [
    { name: "Identify the Citation", text: "Document the exact citation received from DODD including the rule reference and deficiency description." },
    { name: "Analyze Root Cause", text: "Investigate why the deficiency occurred. Consider system issues, training gaps, or process failures." },
    { name: "Develop Corrective Action", text: "Create specific, measurable actions to address the root cause and prevent recurrence." },
    { name: "Assign Responsibility", text: "Identify who will be responsible for implementing each corrective action." },
    { name: "Set Timeline", text: "Establish realistic deadlines for completion of each corrective action." },
    { name: "Verify Implementation", text: "Define how you will verify the corrective actions have been completed and are effective." },
  ];

  return (
    <Layout>
      <PageSEOConfig page="pocHelper" />
      <HowToSchema 
        name="How to Create a Plan of Correction for Ohio DODD" 
        description="Step-by-step guide to creating an effective Plan of Correction (POC) for Ohio DODD citations."
        steps={pocSteps}
        totalTime="PT2H"
      />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Demo Mode Banner */}
          {isDemoMode && <DemoModeBanner />}
          
          {/* Navigation Header */}
          <PageTourHeader routePath="/poc" />
          
          {/* TTS Instructions for Demo Mode */}
          <POCHelperTTSInstructions />
          
          {/* Demo Data Indicator */}
          <DemoDataIndicator 
            show={isDemoMode} 
            label="Viewing sample plans of correction" 
            className="mb-4"
          />
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">
                POC Helper
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Create and manage Plans of Correction
              </p>
            </div>
            
            {/* Demo Mode Toggle */}
            {!isDemoMode && (
              <div className="flex items-center gap-2 p-2 rounded-lg border bg-muted/30">
                <FlaskConical className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground hidden sm:inline">Load Demo</span>
                <Switch 
                  checked={isDemoMode} 
                  onCheckedChange={handleDemoToggle}
                  className="data-[state=checked]:bg-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Generic Template for All Users */}
          <GenericPOCTemplate />

          {/* Full POC Builder - Gated for Agency+ */}
          <FeatureGate feature="poc_helper" showUpgradePrompt={false}>
            <div className="mt-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Your Plans of Correction</h2>
                <Button onClick={() => { resetForm(); setShowCreate(true); }} className="bg-gold text-navy hover:bg-gold/90">
                  <Plus className="h-4 w-4 mr-2" />
                  New POC
                </Button>
              </div>

              {/* Risk Framing Note */}
              <Card className="mb-6 bg-navy/5 border-navy/20">
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Turn citations into improvements:</strong> A well-written POC 
                doesn't just satisfy DODD — it prevents the same issue from happening again. Use this tool to 
                create thorough, professional plans with language that works.
              </p>
            </CardContent>
          </Card>

          {/* POC List */}
          {pocs.length > 0 ? (
            <div className="space-y-4">
              {pocs.map(poc => (
                <Card key={poc.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2">
                          <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500 flex-shrink-0" />
                          <h3 className="font-semibold text-sm sm:text-base truncate max-w-[200px] sm:max-w-none">{poc.title}</h3>
                          <Badge className={cn(statusConfig[poc.status].color, "text-xs whitespace-nowrap flex-shrink-0")}>
                            {statusConfig[poc.status].label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {poc.citationType} • Created {format(parseISO(poc.createdAt), "MMM d, yyyy")}
                        </p>
                        <p className="text-sm line-clamp-2">{poc.citationDescription}</p>
                      </div>
                      <div className="flex gap-0.5 sm:gap-1 flex-shrink-0">
                        <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={() => exportPOC(poc)}>
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={() => handleEdit(poc)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 sm:h-9 sm:w-9 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(poc.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">
                  No Plans of Correction yet
                </p>
                <Button variant="outline" onClick={() => setShowCreate(true)}>
                  Create Your First POC
                </Button>
              </CardContent>
            </Card>
          )}

            </div>
          </FeatureGate>

          {/* Create/Edit Dialog */}
          <Dialog open={showCreate} onOpenChange={(open) => { setShowCreate(open); if (!open) resetForm(); }}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingPoc ? "Edit" : "Create"} Plan of Correction</DialogTitle>
                <DialogDescription>
                  Build a thorough POC with guided templates and AI assistance
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 my-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Title *</Label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g., Documentation POC - July 2024"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Citation Type *</Label>
                    <Select
                      value={formData.citationType}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, citationType: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type..." />
                      </SelectTrigger>
                      <SelectContent>
                        {citationTypes.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Citation Description *</Label>
                    <div className="flex items-center gap-1">
                      <VoiceRecorder 
                        onTranscript={(text) => setFormData(prev => ({ 
                          ...prev, 
                          citationDescription: prev.citationDescription ? `${prev.citationDescription} ${text}` : text 
                        }))}
                      />
                      {formData.citationDescription && (
                        <TextToSpeech text={formData.citationDescription} />
                      )}
                    </div>
                  </div>
                  <Textarea
                    value={formData.citationDescription}
                    onChange={(e) => setFormData(prev => ({ ...prev, citationDescription: e.target.value }))}
                    placeholder="Describe the citation or deficiency..."
                    rows={3}
                  />
                </div>

                {/* AI Suggestion Button */}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAISuggestion}
                  disabled={isGenerating || !formData.citationType || !formData.citationDescription}
                  className="w-full"
                >
                  {isGenerating ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  {isGenerating ? "Generating suggestions..." : "Get AI Suggestions"}
                </Button>

                {/* Suggested Language Accordion */}
                {suggestions && (
                  <Accordion type="single" collapsible className="bg-muted/50 rounded-lg">
                    <AccordionItem value="suggestions" className="border-none">
                      <AccordionTrigger className="px-4 text-sm">
                        View suggested language templates
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4">
                        <div className="space-y-3 text-sm">
                          <div>
                            <p className="font-medium mb-1">Root Cause Examples:</p>
                            <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                              {suggestions.rootCause.map((s, i) => (
                                <li key={i} className="cursor-pointer hover:text-foreground" onClick={() => setFormData(prev => ({ ...prev, rootCause: s }))}>
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-medium mb-1">Corrective Action Examples:</p>
                            <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                              {suggestions.correctiveAction.map((s, i) => (
                                <li key={i} className="cursor-pointer hover:text-foreground" onClick={() => setFormData(prev => ({ ...prev, correctiveAction: s }))}>
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Root Cause Analysis</Label>
                    <div className="flex items-center gap-1">
                      <VoiceRecorder 
                        onTranscript={(text) => setFormData(prev => ({ 
                          ...prev, 
                          rootCause: prev.rootCause ? `${prev.rootCause} ${text}` : text 
                        }))}
                      />
                      {formData.rootCause && (
                        <TextToSpeech text={formData.rootCause} />
                      )}
                    </div>
                  </div>
                  <Textarea
                    value={formData.rootCause}
                    onChange={(e) => setFormData(prev => ({ ...prev, rootCause: e.target.value }))}
                    placeholder="What caused this issue?"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Corrective Action</Label>
                    <div className="flex items-center gap-1">
                      <VoiceRecorder 
                        onTranscript={(text) => setFormData(prev => ({ 
                          ...prev, 
                          correctiveAction: prev.correctiveAction ? `${prev.correctiveAction} ${text}` : text 
                        }))}
                      />
                      {formData.correctiveAction && (
                        <TextToSpeech text={formData.correctiveAction} />
                      )}
                    </div>
                  </div>
                  <Textarea
                    value={formData.correctiveAction}
                    onChange={(e) => setFormData(prev => ({ ...prev, correctiveAction: e.target.value }))}
                    placeholder="What steps will be taken to correct this?"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Responsible Party</Label>
                    <Input
                      value={formData.responsibleParty}
                      onChange={(e) => setFormData(prev => ({ ...prev, responsibleParty: e.target.value }))}
                      placeholder="Who is responsible?"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Target Date</Label>
                    <Input
                      type="date"
                      value={formData.targetDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, targetDate: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Verification Method</Label>
                    <div className="flex items-center gap-1">
                      <VoiceRecorder 
                        onTranscript={(text) => setFormData(prev => ({ 
                          ...prev, 
                          verificationMethod: prev.verificationMethod ? `${prev.verificationMethod} ${text}` : text 
                        }))}
                      />
                      {formData.verificationMethod && (
                        <TextToSpeech text={formData.verificationMethod} />
                      )}
                    </div>
                  </div>
                  <Textarea
                    value={formData.verificationMethod}
                    onChange={(e) => setFormData(prev => ({ ...prev, verificationMethod: e.target.value }))}
                    placeholder="How will you verify the correction is sustained?"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, status: v as POCTemplate["status"] }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => { setShowCreate(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!formData.title || !formData.citationType || !formData.citationDescription}
                  className="bg-gold text-navy hover:bg-gold/90"
                >
                  {editingPoc ? "Update POC" : "Create POC"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </Layout>
  );
}
