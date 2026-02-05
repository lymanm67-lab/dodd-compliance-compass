import { useState, useEffect, useRef } from "react";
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
  LayoutDashboard
} from "lucide-react";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface RoleBasedOnboardingWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after wizard completion to trigger a refetch */
  onComplete?: () => void;
}

type WizardStep = "welcome" | "select-type" | "preview" | "complete";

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

  const stepIndex = ["welcome", "select-type", "preview", "complete"].indexOf(step);
  const progress = ((stepIndex + 1) / 4) * 100;
  const hasAutoPlayed = useRef(false);
  const [speaking, setSpeaking] = useState(false);

  const routeCount = selectedType ? getRouteCountForProvider(selectedType) : null;
  const config = selectedType ? PROVIDER_TYPE_CONFIG[selectedType] : null;

  const getTTSText = (currentStep: WizardStep) => {
    if (currentStep === "welcome")
      return "Welcome to Focus O-S! This wizard will personalize your experience. Focus O-S has over 90 pages of compliance tools. We'll filter the app to show only the pages relevant to your provider type. It takes less than 30 seconds, and you can always toggle to see all pages later using the filter badge in the sidebar footer.";
    if (currentStep === "select-type")
      return "Select your provider type below. This determines which compliance tools, checklists, and guidance you'll see in your sidebar.";
    if (currentStep === "preview" && config)
      return `Great choice! As a ${config.shortLabel} provider, you'll see ${routeCount?.visible} of ${routeCount?.total} pages tailored to your needs. The rest are hidden but always accessible via the Show All toggle.`;
    return "Your personalized experience is ready! The sidebar is now filtered to show only what matters for your provider type.";
  };

  // Auto-play TTS on first open at the welcome step
  useEffect(() => {
    if (open && step === "welcome" && !hasAutoPlayed.current) {
      hasAutoPlayed.current = true;
      // Small delay for dialog animation
      const t = setTimeout(() => {
        speakText(getTTSText("welcome"));
        setSpeaking(true);
        // Monitor speaking state
        const interval = setInterval(() => {
          if (!isSpeaking()) {
            setSpeaking(false);
            clearInterval(interval);
          }
        }, 500);
      }, 600);
      return () => clearTimeout(t);
    }
  }, [open, step]);

  // Stop TTS when dialog closes
  useEffect(() => {
    if (!open) {
      stopSpeaking();
      setSpeaking(false);
    }
  }, [open]);

  const handleTTS = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      speakText(getTTSText(step));
      setSpeaking(true);
      const interval = setInterval(() => {
        if (!isSpeaking()) {
          setSpeaking(false);
          clearInterval(interval);
        }
      }, 500);
    }
  };

  const handleSave = async () => {
    if (!user || !selectedType) return;
    setIsSaving(true);

    try {
      // Check for existing primary profile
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
    onOpenChange(false);
    setStep("welcome");
    navigate("/command-center");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Role-Based Setup
            </DialogTitle>
            <Button variant="ghost" size="sm" className={cn("h-7 w-7 p-0", speaking && "text-primary")} onClick={handleTTS}>
              {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
          </div>
          <DialogDescription>
            Step {stepIndex + 1} of 4 — Personalize your FocusOS experience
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
                FocusOS has <strong>90+ pages</strong> of compliance tools, checklists, and guidance. 
                This wizard filters the app to show only what's relevant to 
                <strong> your provider type</strong>.
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>Takes less than 30 seconds</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>You can always toggle to see all pages later</span>
              </div>
              <Button onClick={() => setStep("select-type")} className="mt-4">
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
                            onClick={() => setSelectedType(providerId)}
                            className={cn(
                              "flex items-center gap-2 p-2.5 rounded-lg border transition-all text-left group",
                              "hover:shadow-md hover:scale-[1.01]",
                              isSelected
                                ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20"
                                : "border-border hover:border-primary/50 bg-card"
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
                              <p className="text-[10px] text-muted-foreground">
                                {counts.visible} pages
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
                <Button variant="outline" onClick={() => setStep("welcome")}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button 
                  onClick={() => setStep("preview")} 
                  disabled={!selectedType}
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
                <Button variant="outline" onClick={() => setStep("select-type")}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Change Type
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Apply & Continue"} 
                  {!isSaving && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Complete */}
          {step === "complete" && config && (
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">
                You're All Set! 🎉
              </h3>
              <p className="text-muted-foreground">
                Your sidebar is now filtered for <strong>{config.shortLabel}</strong> providers. 
                Only relevant compliance tools, checklists, and guidance will appear.
              </p>
              <Button onClick={handleFinish} size="lg">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Go to Command Center
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
