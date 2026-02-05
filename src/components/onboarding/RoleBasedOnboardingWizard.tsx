import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { PROVIDER_TYPE_CONFIG, PROVIDER_CATEGORIES, type ProviderTypeId } from "@/constants/providerTypes";
import { getRouteCountForProvider } from "@/config/providerNavMapping";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Filter, 
  Volume2,
  VolumeX,
  LayoutDashboard,
  FlaskConical,
  RotateCcw,
  X
} from "lucide-react";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface RoleBasedOnboardingWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

type WizardStep = "welcome" | "select-type" | "preview" | "complete";

const DEMO_PROVIDER: ProviderTypeId = "group-home";
const DEMO_STEP_DELAY = 1800;

const DEMO_TTS_SCRIPTS: Record<WizardStep, string> = {
  welcome: 
    "Welcome to the Focus O-S setup demo! I'll walk you through each step automatically. " +
    "This wizard personalizes your experience by filtering the app to show only the pages relevant to your provider type. " +
    "Watch as I select a provider type and show you how the filtering works.",
  "select-type": 
    "Now I'm selecting Group Home as the provider type. " +
    "Each provider type has a different set of compliance tools, checklists, and pages. " +
    "Notice how each option shows the number of pages tailored for that type. " +
    "If you operate multiple provider types, you can create separate agency profiles for each one.",
  preview: 
    "Here's the preview of your filtered experience. " +
    "As a Group Home provider, you'll see a customized set of pages tailored to your needs. " +
    "The remaining pages are hidden but always accessible using the Show All toggle in the sidebar footer. " +
    "In a real setup, clicking Apply would save this to your profile. Since this is a demo, nothing will be saved.",
  complete: 
    "That's the complete setup flow! In a real session, your sidebar would now be filtered for Group Home providers. " +
    "You can retake this demo or exit and run the real setup anytime. " +
    "Remember, multi-provider agencies can create separate profiles for each type.",
};

export function RoleBasedOnboardingWizard({ 
  open, 
  onOpenChange, 
  onComplete 
}: RoleBasedOnboardingWizardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<WizardStep>("welcome");
  const [selectedType, setSelectedType] = useState<ProviderTypeId | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const demoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stepIndex = ["welcome", "select-type", "preview", "complete"].indexOf(step);
  const progress = ((stepIndex + 1) / 4) * 100;
  const hasAutoPlayed = useRef(false);
  const [speaking, setSpeaking] = useState(false);

  const routeCount = selectedType ? getRouteCountForProvider(selectedType) : null;
  const config = selectedType ? PROVIDER_TYPE_CONFIG[selectedType] : null;

  const getTTSText = (currentStep: WizardStep) => {
    if (isDemoMode) return DEMO_TTS_SCRIPTS[currentStep];
    if (currentStep === "welcome")
      return "Welcome to Focus O-S! This wizard will personalize your experience. Focus O-S lets you filter the app to show only the pages relevant to your provider type. It takes less than 30 seconds, and you can always toggle to see all pages later using the filter badge in the sidebar footer.";
    if (currentStep === "select-type")
      return "Select your provider type below. This determines which compliance tools, checklists, and guidance you'll see in your sidebar.";
    if (currentStep === "preview" && config)
      return `Great choice! As a ${config.shortLabel} provider, you'll see ${routeCount?.visible} of ${routeCount?.total} pages tailored to your needs. The rest are hidden but always accessible via the Show All toggle.`;
    return "Your personalized experience is ready! The sidebar is now filtered to show only what matters for your provider type.";
  };

  const playTTS = useCallback((text: string) => {
    stopSpeaking();
    speakText(text);
    setSpeaking(true);
    const interval = setInterval(() => {
      if (!isSpeaking()) {
        setSpeaking(false);
        clearInterval(interval);
      }
    }, 500);
  }, []);

  // Auto-play TTS on first open at the welcome step (non-demo)
  useEffect(() => {
    if (open && step === "welcome" && !hasAutoPlayed.current && !isDemoMode) {
      hasAutoPlayed.current = true;
      const t = setTimeout(() => {
        playTTS(getTTSText("welcome"));
      }, 600);
      return () => clearTimeout(t);
    }
  }, [open, step]);

  // Stop TTS when dialog closes
  useEffect(() => {
    if (!open) {
      stopSpeaking();
      setSpeaking(false);
      clearDemoTimers();
    }
  }, [open]);

  const clearDemoTimers = () => {
    if (demoTimeoutRef.current) {
      clearTimeout(demoTimeoutRef.current);
      demoTimeoutRef.current = null;
    }
  };

  const handleTTS = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      playTTS(getTTSText(step));
    }
  };

  // Demo mode flow
  const startDemo = useCallback(() => {
    setIsDemoMode(true);
    setDemoRunning(true);
    setStep("welcome");
    setSelectedType(null);
    toast.info("🧪 Demo Mode activated — watch the wizard auto-fill!");

    // Step 1: Welcome — narrate, then advance
    setTimeout(() => {
      playTTS(DEMO_TTS_SCRIPTS.welcome);
    }, 400);

    demoTimeoutRef.current = setTimeout(() => {
      // Step 2: Select type
      setStep("select-type");
      playTTS(DEMO_TTS_SCRIPTS["select-type"]);

      demoTimeoutRef.current = setTimeout(() => {
        // Auto-select Group Home
        setSelectedType(DEMO_PROVIDER);

        demoTimeoutRef.current = setTimeout(() => {
          // Step 3: Preview
          setStep("preview");
          playTTS(DEMO_TTS_SCRIPTS.preview);

          demoTimeoutRef.current = setTimeout(() => {
            // Step 4: Complete
            setStep("complete");
            playTTS(DEMO_TTS_SCRIPTS.complete);
            setDemoRunning(false);
          }, DEMO_STEP_DELAY * 3);
        }, DEMO_STEP_DELAY);
      }, DEMO_STEP_DELAY);
    }, DEMO_STEP_DELAY * 2);
  }, [playTTS]);

  const exitDemo = useCallback(() => {
    clearDemoTimers();
    stopSpeaking();
    setSpeaking(false);
    setIsDemoMode(false);
    setDemoRunning(false);
    setStep("welcome");
    setSelectedType(null);
    toast.info("Demo ended — ready for real setup");
  }, []);

  const retakeDemo = useCallback(() => {
    clearDemoTimers();
    stopSpeaking();
    setSpeaking(false);
    setDemoRunning(false);
    // Reset and restart
    setTimeout(() => startDemo(), 200);
  }, [startDemo]);

  const handleSave = async () => {
    if (!user || !selectedType) return;
    if (isDemoMode) {
      // Demo mode — don't save, just show complete
      setStep("complete");
      playTTS(DEMO_TTS_SCRIPTS.complete);
      return;
    }
    setIsSaving(true);

    try {
      const { data: existing } = await supabase
        .from("agency_profiles")
        .select("id")
        .eq("user_id", user.id)
        .eq("is_primary", true)
        .maybeSingle();

      if (existing) {
        await supabase
          .from("agency_profiles")
          .update({ provider_type: selectedType })
          .eq("id", existing.id);
      } else {
        await supabase
          .from("agency_profiles")
          .insert({
            user_id: user.id,
            provider_type: selectedType,
            profile_name: PROVIDER_TYPE_CONFIG[selectedType].shortLabel,
            is_primary: true,
          });
      }

      setStep("complete");
      toast.success(`Navigation filtered for ${PROVIDER_TYPE_CONFIG[selectedType].shortLabel}!`);
      onComplete?.();
    } catch (error) {
      console.error("Error saving provider type:", error);
      toast.error("Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFinish = () => {
    if (isDemoMode) {
      exitDemo();
      return;
    }
    onOpenChange(false);
    setStep("welcome");
    navigate("/command-center");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        {/* Demo Mode Banner */}
        {isDemoMode && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 mb-2 animate-in fade-in slide-in-from-top-1">
            <FlaskConical className="h-4 w-4 text-amber-500 flex-shrink-0" />
            <span className="text-xs font-medium text-amber-700 dark:text-amber-300 flex-1">
              Demo Mode — {demoRunning ? "Auto-filling wizard..." : "Preview complete"}
            </span>
            {!demoRunning && (
              <Button variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1 text-amber-600 dark:text-amber-400" onClick={retakeDemo}>
                <RotateCcw className="h-3 w-3" /> Retake
              </Button>
            )}
            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs text-amber-600 dark:text-amber-400" onClick={exitDemo}>
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}

        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Role-Based Setup
            </DialogTitle>
            <div className="flex items-center gap-1">
              {!isDemoMode && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1.5 text-xs text-orange-500 hover:text-orange-600 hover:bg-orange-500/10"
                  onClick={startDemo}
                  title="Watch a demo walkthrough"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Demo
                </Button>
              )}
              <Button variant="ghost" size="sm" className={cn("h-7 w-7 p-0", speaking && "text-primary")} onClick={handleTTS}>
                {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          <DialogDescription>
            Step {stepIndex + 1} of 4 — {isDemoMode ? "Demo walkthrough" : "Personalize your FocusOS experience"}
          </DialogDescription>
          <Progress value={progress} className="h-1.5 mt-2" />
        </DialogHeader>

        <div className="py-4">
          {/* Step 1: Welcome */}
          {step === "welcome" && (
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Filter className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">
                Let's Personalize Your Experience
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                FocusOS lets you filter the app to show only the compliance tools, checklists, and guidance relevant to 
                <strong>your provider type</strong>. Multi-provider? Create separate profiles for each.
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>Takes less than 30 seconds</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>You can always toggle to see all pages later</span>
              </div>
              <Button onClick={() => setStep("select-type")} className="mt-4" disabled={demoRunning}>
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Step 2: Select Provider Type */}
          {step === "select-type" && (
            <div className="space-y-4">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold text-foreground">Select Your Provider Type</h3>
                <p className="text-sm text-muted-foreground">
                  This determines which pages and tools appear in your sidebar
                </p>
              </div>

              <div className="space-y-5">
                {Object.entries(PROVIDER_CATEGORIES).map(([categoryId, category]) => (
                  <div key={categoryId} className="space-y-2">
                    <div className="flex items-center gap-2 pb-1 border-b border-border">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        categoryId === 'core-dd' ? 'bg-blue-500' : 
                        categoryId === 'dd-support' ? 'bg-emerald-500' : 'bg-amber-500'
                      )} />
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {category.label}
                      </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {category.providers.map((providerId) => {
                        const provConfig = PROVIDER_TYPE_CONFIG[providerId];
                        const Icon = provConfig.icon;
                        const isSelected = selectedType === providerId;
                        const counts = getRouteCountForProvider(providerId);
                        
                        return (
                          <button
                            key={providerId}
                            onClick={() => !demoRunning && setSelectedType(providerId)}
                            disabled={demoRunning}
                            className={cn(
                              "flex items-center gap-2 p-2.5 rounded-lg border transition-all text-left group",
                              "hover:shadow-md hover:scale-[1.01]",
                              isSelected
                                ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20"
                                : "border-border hover:border-primary/50 bg-card",
                              demoRunning && "cursor-default"
                            )}
                          >
                            <div className={cn(
                              "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0",
                              isSelected ? "bg-primary/10" : "bg-muted"
                            )}>
                              <Icon className={cn(
                                "w-5 h-5",
                                isSelected ? "text-primary" : provConfig.color
                              )} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className={cn(
                                "font-medium text-sm truncate",
                                isSelected ? "text-primary" : "text-foreground"
                              )}>
                                {provConfig.shortLabel}
                              </p>
                              <p className="text-[10px] text-muted-foreground truncate">
                                {provConfig.label}
                              </p>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep("welcome")} disabled={demoRunning}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button 
                  onClick={() => setStep("preview")} 
                  disabled={!selectedType || demoRunning}
                >
                  Preview <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Preview */}
          {step === "preview" && config && routeCount && (
            <div className="space-y-4">
              <div className="text-center">
                <div className={cn(
                  "mx-auto w-14 h-14 rounded-xl flex items-center justify-center mb-3",
                  config.bgColor
                )}>
                  <config.icon className={cn("h-7 w-7", config.color)} />
                </div>
                <h3 className="text-lg font-bold text-foreground">
                  {config.shortLabel} Provider
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {config.ttsDescription}
                </p>
              </div>

              <div className="rounded-lg border bg-muted/30 p-4 text-center">
                <div className="flex items-center justify-center gap-6">
                  <div>
                    <p className="text-3xl font-bold text-primary">{routeCount.visible}</p>
                    <p className="text-xs text-muted-foreground">Pages for you</p>
                  </div>
                  <div className="h-10 w-px bg-border" />
                  <div>
                    <p className="text-3xl font-bold text-muted-foreground">{routeCount.total - routeCount.visible}</p>
                    <p className="text-xs text-muted-foreground">Hidden (not relevant)</p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border bg-blue-50 dark:bg-blue-950/20 p-3">
                <p className="text-sm text-blue-900 dark:text-blue-200">
                  <strong>💡 Tip:</strong> You can toggle the filter anytime using the 
                  <Filter className="h-3.5 w-3.5 inline mx-1" /> 
                  button in the sidebar footer.
                </p>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep("select-type")} disabled={demoRunning}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Change Type
                </Button>
                <Button onClick={handleSave} disabled={isSaving || demoRunning}>
                  {isDemoMode ? "Apply (Demo)" : isSaving ? "Saving..." : "Apply & Continue"} 
                  {!isSaving && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Complete */}
          {step === "complete" && (
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">
                {isDemoMode ? "Demo Preview Complete! 🧪" : "You're All Set! 🎉"}
              </h3>
              <p className="text-muted-foreground">
                {isDemoMode ? (
                  <>
                    You've seen how the wizard filters the sidebar for <strong>{config?.shortLabel || "your"}</strong> providers. 
                    No data was saved — this was just a preview.
                  </>
                ) : (
                  <>
                    Your sidebar is now filtered for <strong>{config?.shortLabel}</strong> providers. 
                    Only relevant compliance tools, checklists, and guidance will appear.
                  </>
                )}
              </p>
              {isDemoMode ? (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                  <Button variant="outline" onClick={retakeDemo} className="gap-2">
                    <RotateCcw className="h-4 w-4" /> Retake Demo
                  </Button>
                  <Button onClick={exitDemo} className="gap-2">
                    <X className="h-4 w-4" /> End Demo & Start Real Setup
                  </Button>
                </div>
              ) : (
                <Button onClick={handleFinish} size="lg">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Go to Command Center
                </Button>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
