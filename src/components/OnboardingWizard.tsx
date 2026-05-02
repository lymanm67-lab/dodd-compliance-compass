import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Play,
  RotateCcw,
  FlaskConical,
  Pause,
  Square,
  Volume2,
  Plus,
  ClipboardCheck
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { getDemoDataForProvider } from "@/constants/onboardingDemoData";
import { speakText, stopSpeaking, pauseSpeaking, resumeSpeaking } from "@/lib/speechUtils";
import { useOnboardingProgress } from "@/hooks/useOnboardingProgress";
import { useAgencyProfiles } from "@/hooks/useAgencyProfiles";
import { ProviderTypeId, PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import { getOnboardingSteps, OnboardingStepConfig } from "@/config/onboardingSteps";
import { ProviderTypeStep } from "@/components/onboarding/ProviderTypeStep";
import { OnboardingReviewStep } from "@/components/onboarding/OnboardingReviewStep";
import {
  AgencyInfoStep,
  FacilitySetupStep,
  StaffingRatiosStep,
  HomeSetupStep,
  EVVSetupStep,
  StaffSchedulingStep,
  HostFamilyStep,
  BackupCareStep,
  SelfEmploymentStep,
  ServiceAreasStep,
  MCOEnrollmentStep,
  POCDocumentationStep,
  PCSARelationshipsStep,
  ReferralTrackingStep,
  OutcomesSetupStep,
  CaregiverCredentialingStep,
  ServiceTypesStep,
  BeneficiarySetupStep,
  BillingCyclesStep,
  FleetInfoStep,
  RoutingSetupStep,
  MedicaidBillingStep,
  ProgramSetupStep,
  TransportationConfigStep,
  DailyProgrammingStep,
  ComplianceCalendarStep,
  NotificationsStep,
  GoalsStep,
} from "@/components/onboarding/steps/ProviderSpecificSteps";
import {
  PracticeInfoStep,
  ConsultingFocusStep,
} from "@/components/onboarding/steps/ConsultantSteps";
import { InviteTeamStep } from "@/components/onboarding/steps/InviteTeamStep";

interface OnboardingWizardProps {
  onComplete: () => void;
  isRetake?: boolean;
  editingProfileId?: string | null;
}

// Map step IDs to their components
const STEP_COMPONENTS: Record<string, React.FC<any>> = {
  agency_info: AgencyInfoStep,
  facility_setup: FacilitySetupStep,
  staffing_ratios: StaffingRatiosStep,
  home_setup: HomeSetupStep,
  evv_setup: EVVSetupStep,
  staff_scheduling: StaffSchedulingStep,
  host_family: HostFamilyStep,
  backup_care: BackupCareStep,
  self_employment: SelfEmploymentStep,
  service_areas: ServiceAreasStep,
  mco_enrollment: MCOEnrollmentStep,
  poc_documentation: POCDocumentationStep,
  pcsa_relationships: PCSARelationshipsStep,
  referral_tracking: ReferralTrackingStep,
  outcomes_setup: OutcomesSetupStep,
  caregiver_credentialing: CaregiverCredentialingStep,
  service_types: ServiceTypesStep,
  beneficiary_setup: BeneficiarySetupStep,
  billing_cycles: BillingCyclesStep,
  fleet_info: FleetInfoStep,
  routing_setup: RoutingSetupStep,
  medicaid_billing: MedicaidBillingStep,
  program_setup: ProgramSetupStep,
  transportation_config: TransportationConfigStep,
  daily_programming: DailyProgrammingStep,
  compliance_calendar: ComplianceCalendarStep,
  notifications: NotificationsStep,
  invite_team: InviteTeamStep,
  goals: GoalsStep,
  // Consultant-specific
  practice_info: PracticeInfoStep,
  consulting_focus: ConsultingFocusStep,
};

export function OnboardingWizard({ onComplete, isRetake = false, editingProfileId = null }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedProviderType, setSelectedProviderType] = useState<ProviderTypeId | null>(null);
  const [showReview, setShowReview] = useState(false);
  const { completeOnboarding } = useOnboardingProgress();
  const { createProfile, profiles, updateProfile } = useAgencyProfiles();
  const [demoMode, setDemoMode] = useState(false);
  const [demoCompleted, setDemoCompleted] = useState(false);
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const [ttsPaused, setTtsPaused] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({
    enableEmailNotifications: true,
    enablePushNotifications: true,
    reminderDays: "30",
  });

  // Load existing profile data when editing
  useEffect(() => {
    if (editingProfileId && profiles.length > 0) {
      const profileToEdit = profiles.find(p => p.id === editingProfileId);
      if (profileToEdit) {
        setIsEditMode(true);
        setSelectedProviderType(profileToEdit.provider_type as ProviderTypeId);
        // Load setup data from the profile
        if (profileToEdit.setup_data) {
          setFormData(prev => ({
            ...prev,
            ...(profileToEdit.setup_data as Record<string, any>),
          }));
        }
        // Skip provider selection step, go to step 1
        setCurrentStep(1);
      }
    }
  }, [editingProfileId, profiles]);

  // Step-specific TTS narrations based on step ID
  const STEP_NARRATIONS: Record<string, string> = {
    // Step 0 is provider selection (handled separately)
    agency_info: "Tell us about your organization. I've filled in a sample organization name, selected an organization size, and set your role. These help personalize your compliance experience.",
    // ICF steps
    facility_setup: "Configure your facility details here. The demo shows sample bed capacity, facility type, and license information typical for an ICF operation.",
    staffing_ratios: "Set up your staffing requirements. I've entered sample day, evening, and night shift staffing numbers along with RN and LPN availability settings.",
    // Group Home steps
    home_setup: "Configure your group home details. The demo shows sample home count, beds per home, and staffing configuration for residential operations.",
    // Shared Living steps
    host_family: "Enter host family information here. Sample data shows family count, individuals served, and background check requirements.",
    backup_care: "Set up backup caregiver arrangements. The demo includes sample backup caregiver name and contact information for continuity of care.",
    // Independent Provider steps
    self_employment: "Configure your self-employment details. Sample data includes business type, EIN number, and insurance information.",
    service_areas: "Define your service coverage area. The demo shows sample counties served and MCO enrollments for your service region.",
    // Agency Provider steps
    caregiver_credentialing: "Set up caregiver credential tracking. I've entered sample caregiver count and the required certifications to track including CPR, First Aid, DODD 40-hour Training, Medication Administration, and Background Checks.",
    service_types: "Configure the services you provide. The demo shows sample service offerings like Homemaker Personal Care, Supported Employment, and Respite Care.",
    staff_scheduling: "Set up staff scheduling preferences. Sample data includes shift pattern, staff count, and overtime tracking settings.",
    // Home Health steps
    mco_enrollment: "Configure your Managed Care Organization enrollments. The demo shows sample MCO partnerships and contract details.",
    poc_documentation: "Set up Plan of Care documentation workflow. Sample settings show documentation frequency and electronic record preferences.",
    // Youth Housing steps
    pcsa_relationships: "Configure your county PCSA partnerships. The demo shows sample agency relationships and referral source configurations.",
    referral_tracking: "Set up referral and placement tracking. Sample data includes referral sources and intake process settings.",
    outcomes_setup: "Configure success metrics and outcomes tracking. The demo shows how to track program effectiveness and youth outcomes.",
    // Money Manager steps
    beneficiary_setup: "Set up beneficiary portfolio management. Sample data includes client count and service type configurations.",
    billing_cycles: "Configure your billing workflow. The demo shows monthly billing cycle setup and software preferences.",
    // NEMT steps
    fleet_info: "Enter your fleet information. Sample data includes vehicle count, vehicle types, and driver count.",
    routing_setup: "Configure service area and routing. The demo shows sample counties covered and routing software settings.",
    medicaid_billing: "Set up Medicaid billing for trips. Sample configuration shows billing integration and trip verification methods.",
    // Adult Day steps
    program_setup: "Configure your program details. Sample data includes daily capacity, program hours, and program types offered.",
    transportation_config: "Set up participant transportation. The demo shows vehicle count and transportation service settings.",
    daily_programming: "Configure daily activity programming. Sample settings show meal provision and activity coordinator staffing.",
    // Common steps
    evv_setup: "Configure Electronic Visit Verification. The demo shows EVV enabled with a sample vendor selection for compliance tracking.",
    compliance_calendar: "Set up your compliance calendar. Sample reminders are configured for surveys, inspections, and certification renewals.",
    notifications: "Configure notification preferences. I've enabled email notifications with sample reminder timing to help you stay on top of important compliance deadlines.",
    goals: "Finally, set your agency goals and priorities. The demo shows common objectives like becoming audit-ready and tracking your progress toward compliance milestones.",
    // Review step
    review: "Here is a summary of all your agency configuration. Review each section carefully. If you need to make changes, click the Edit button next to any section. When everything looks correct, click Complete Setup to finish. If you run multiple businesses like an Adult Day Service, Home Health, and Money Manager, you can add additional agency profiles after completing this setup. Each business gets its own profile with separate compliance tracking.",
  };

  // TTS narration for demo mode steps
  const getDemoNarration = useCallback((step: number, providerType: ProviderTypeId) => {
    const providerName = PROVIDER_TYPE_CONFIG[providerType]?.shortLabel || "provider";
    const steps = getOnboardingSteps(providerType);
    
    // Step 0 is provider selection
    if (step === 0) {
      return `Welcome to demo mode! I've selected ${providerName} as your provider type. This shows you what a fully configured agency looks like. Click Continue to explore each setup step with pre-filled sample data.`;
    }
    
    // Get the actual step config for steps 1+
    const stepConfig = steps[step - 1];
    if (stepConfig && STEP_NARRATIONS[stepConfig.id]) {
      return STEP_NARRATIONS[stepConfig.id];
    }
    
    return `Step ${step + 1}: This section shows sample configuration for your ${providerName} agency. Review the pre-filled data to understand what information is needed.`;
  }, []);

  // Speak current step narration
  const speakStepNarration = useCallback(() => {
    if (!demoMode || !selectedProviderType) return;
    
    stopSpeaking();
    const narration = getDemoNarration(currentStep, selectedProviderType);
    
    // Set up speech synthesis event handlers
    const utterance = new SpeechSynthesisUtterance(narration);
    utterance.onstart = () => {
      setTtsPlaying(true);
      setTtsPaused(false);
    };
    utterance.onend = () => {
      setTtsPlaying(false);
      setTtsPaused(false);
    };
    utterance.onerror = () => {
      setTtsPlaying(false);
      setTtsPaused(false);
    };
    
    speakText(narration);
    setTtsPlaying(true);
  }, [demoMode, selectedProviderType, currentStep, getDemoNarration]);

  // TTS Controls
  const handleTTSPlayPause = useCallback(() => {
    if (ttsPlaying && !ttsPaused) {
      pauseSpeaking();
      setTtsPaused(true);
    } else if (ttsPaused) {
      resumeSpeaking();
      setTtsPaused(false);
    } else {
      speakStepNarration();
    }
  }, [ttsPlaying, ttsPaused, speakStepNarration]);

  const handleTTSStop = useCallback(() => {
    stopSpeaking();
    setTtsPlaying(false);
    setTtsPaused(false);
  }, []);

  // Auto-narrate when demo mode step changes
  useEffect(() => {
    if (demoMode && selectedProviderType) {
      const timer = setTimeout(() => {
        speakStepNarration();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentStep, demoMode, selectedProviderType]);

  // Stop TTS on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Load demo data for selected provider type
  const loadDemoData = () => {
    // Default to agency-nonmed for demo if none selected
    const demoProviderType = selectedProviderType || "agency-nonmed";
    const demoData = getDemoDataForProvider(demoProviderType);
    
    setSelectedProviderType(demoProviderType);
    setFormData({
      ...formData,
      ...demoData,
    });
    setDemoMode(true);
    
    // Speak intro narration
    const providerName = PROVIDER_TYPE_CONFIG[demoProviderType]?.shortLabel || "agency";
    speakText(`Demo mode activated for ${providerName}. I'll guide you through each setup step with sample data. Use the audio controls to pause or stop narration at any time.`);
    setTtsPlaying(true);
    
    toast.success("Demo data loaded! Audio guide enabled.", {
      icon: <FlaskConical className="w-4 h-4" />,
    });
  };

  // Clear demo data
  const clearDemoData = () => {
    stopSpeaking();
    setTtsPlaying(false);
    setTtsPaused(false);
    setFormData({
      enableEmailNotifications: true,
      enablePushNotifications: true,
      reminderDays: "30",
    });
    setDemoMode(false);
    setDemoCompleted(false);
    setCurrentStep(0);
    setSelectedProviderType(null);
    
    // Clear any stale completion flags if user has no real completed profiles
    const hasRealCompletedProfiles = profiles.some(p => p.setup_completed && !p.profile_name?.includes('Demo'));
    if (!hasRealCompletedProfiles) {
      localStorage.removeItem("onboarding-complete");
      localStorage.removeItem("agency-settings");
      localStorage.removeItem("selected-provider-type");
    }
    
    toast.info("Demo ended. Start your real setup!");
  };

  // Get dynamic steps based on provider type
  const providerSteps = selectedProviderType 
    ? getOnboardingSteps(selectedProviderType) 
    : [];
  
  // Total steps = 1 (provider selection) + provider-specific steps + 1 (review)
  const totalSteps = 1 + providerSteps.length + 1; // +1 for review step
  const isOnReviewStep = currentStep === totalSteps - 1;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const handleNext = async () => {
    // Step 0: Provider selection
    if (currentStep === 0) {
      if (!selectedProviderType) {
        toast.error("Please select a provider type to continue");
        return;
      }
      setCurrentStep(1);
      return;
    }

    // Last step (review) - complete setup
    if (isOnReviewStep) {
      // Demo mode - don't save anything, show demo completion screen
      if (demoMode) {
        speakText("Demo complete! You've seen how the agency setup works with sample data. To actually set up your agency, click 'End Demo & Start Setup' below.");
        setDemoCompleted(true);
        return;
      }

      // Real setup - save preferences to database and localStorage
      const metadata = {
        provider_type: selectedProviderType,
        ...formData,
      };
      
      // Update existing profile or create new one
      const profileName = formData.agencyName || `${PROVIDER_TYPE_CONFIG[selectedProviderType!]?.shortLabel} Agency`;
      
      if (isEditMode && editingProfileId) {
        // Update existing profile
        await updateProfile(editingProfileId, {
          profile_name: profileName,
          setup_data: formData,
          setup_completed: true,
        });
        toast.success("Profile Updated!", {
          description: "Your agency profile has been updated successfully.",
        });
      } else {
        // Create new profile
        await createProfile(profileName, selectedProviderType!, formData, profiles.length === 0);
        toast.success("Welcome to FocusOS!", {
          description: profiles.length > 0 
            ? "New agency profile created successfully!" 
            : "Your agency is ready to go!",
        });
      }
      
      await completeOnboarding(metadata);
      localStorage.setItem("agency-settings", JSON.stringify({ ...formData, providerType: selectedProviderType }));
      localStorage.setItem("selected-provider-type", selectedProviderType!);
      localStorage.setItem("onboarding-complete", "true");
      
      onComplete();
      return;
    }

    // Move to next step (including to review step)
    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Navigate to specific step from review
  const handleEditSection = (stepIndex: number) => {
    setCurrentStep(stepIndex);
  };

  const updateFormData = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  // Get current step config (after provider selection, before review)
  const currentStepConfig = currentStep > 0 && currentStep < totalSteps - 1 
    ? providerSteps[currentStep - 1] 
    : null;
  const providerConfig = selectedProviderType ? PROVIDER_TYPE_CONFIG[selectedProviderType] : null;
  
  // Render step content
  const renderStepContent = () => {
    // Step 0: Provider selection
    if (currentStep === 0) {
      return (
        <ProviderTypeStep 
          selectedType={selectedProviderType} 
          onSelect={setSelectedProviderType} 
        />
      );
    }

    // Review step (last step)
    if (isOnReviewStep && selectedProviderType) {
      return (
        <OnboardingReviewStep
          formData={formData}
          providerType={selectedProviderType}
          onEditSection={handleEditSection}
          demoMode={demoMode}
        />
      );
    }

    // Provider-specific steps
    if (currentStepConfig && selectedProviderType) {
      const StepComponent = STEP_COMPONENTS[currentStepConfig.id];
      if (StepComponent) {
        return (
          <StepComponent
            formData={formData}
            updateFormData={updateFormData}
            providerType={selectedProviderType}
          />
        );
      }
    }

    return <div className="text-center text-muted-foreground">Step not found</div>;
  };

  // Build step indicators
  const renderStepIndicators = () => {
    const indicators = [];
    
    // Provider selection step
    indicators.push({
      id: "provider_type",
      title: "Provider Type",
      icon: Sparkles,
      isActive: currentStep === 0,
      isComplete: currentStep > 0,
    });

    // Provider-specific steps
    providerSteps.forEach((step, index) => {
      indicators.push({
        id: step.id,
        title: step.title,
        icon: step.icon,
        isActive: currentStep === index + 1,
        isComplete: currentStep > index + 1,
      });
    });

    // Review step
    indicators.push({
      id: "review",
      title: "Review",
      icon: ClipboardCheck,
      isActive: isOnReviewStep,
      isComplete: false, // Never complete until submitted
    });

    // Show max 5 indicators on mobile, all on desktop
    const visibleIndicators = indicators.slice(0, 5);
    const remainingCount = indicators.length - 5;

    return (
      <div className="flex justify-between items-center">
        {visibleIndicators.map((step, index) => (
          <div 
            key={step.id}
            className={`flex flex-col items-center gap-1 ${
              step.isActive 
                ? "text-primary" 
                : step.isComplete 
                  ? "text-primary/60" 
                  : "text-muted-foreground"
            }`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              step.isActive 
                ? "bg-primary text-primary-foreground" 
                : step.isComplete 
                  ? "bg-primary/20 text-primary" 
                  : "bg-muted text-muted-foreground"
            }`}>
              {step.isComplete ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <step.icon className="w-5 h-5" />
              )}
            </div>
            <span className="text-xs font-medium hidden sm:block truncate max-w-[60px]" title={step.title}>
              {step.title}
            </span>
          </div>
        ))}
        {remainingCount > 0 && (
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-muted">
              <span className="text-sm font-medium">+{remainingCount}</span>
            </div>
            <span className="text-xs font-medium hidden sm:block">more</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/10" />
      
      {/* Decorative floating orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      
      {/* Decorative shapes */}
      <div className="absolute top-10 right-20 w-4 h-4 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }} />
      <div className="absolute bottom-32 left-20 w-3 h-3 bg-emerald-500/40 rounded-full animate-bounce" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/3 right-1/4 w-2 h-2 bg-amber-500/40 rounded-full animate-bounce" style={{ animationDelay: '1.5s' }} />

      {/* Demo Completion Screen */}
      {demoCompleted ? (
        <Card className="w-full max-w-lg relative z-10 border-amber-300 shadow-2xl shadow-amber-500/20 backdrop-blur-sm bg-card/95">
          {/* Amber gradient top border for demo */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 rounded-t-lg" />
          
          <CardHeader className="text-center pb-4 pt-6">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center bg-gradient-to-br from-amber-100 to-amber-200 relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-300/30 to-transparent blur-xl" />
                <FlaskConical className="w-10 h-10 text-amber-600 relative z-10" />
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 mb-2">
              <Badge className="bg-amber-100 text-amber-800 border-amber-300">
                <FlaskConical className="w-3 h-3 mr-1" />
                Demo Mode
              </Badge>
            </div>
            <CardTitle className="text-2xl font-display text-amber-800">
              Demo Preview Complete!
            </CardTitle>
            <CardDescription className="text-amber-700">
              You've explored how the agency setup works with sample data.
              No data was saved—this was a preview only.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 pb-6">
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium mb-1">What you explored:</p>
                  <ul className="list-disc list-inside space-y-1 text-amber-700">
                    <li>Provider-specific setup steps</li>
                    <li>Sample configuration data</li>
                    <li>Review and confirmation workflow</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Button 
                onClick={clearDemoData}
                className="w-full gap-2 bg-gradient-to-r from-primary to-emerald-600 hover:from-primary/90 hover:to-emerald-600/90 shadow-lg"
              >
                <ArrowRight className="w-4 h-4" />
                End Demo & Start Real Setup
              </Button>
              <Button 
                variant="outline"
                onClick={() => {
                  setDemoCompleted(false);
                  setCurrentStep(0);
                }}
                className="w-full gap-2 border-amber-300 text-amber-700 hover:bg-amber-50"
              >
                <RotateCcw className="w-4 h-4" />
                Review Demo Again
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="w-full max-w-2xl relative z-10 border-primary/20 shadow-2xl shadow-primary/10 backdrop-blur-sm bg-card/95">
          {/* Gradient top border */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-emerald-500 to-amber-500 rounded-t-lg" />
        
        {/* Demo Mode Banner */}
        {demoMode ? (
          <div className="mx-4 mt-4 p-3 rounded-lg bg-amber-100 border border-amber-300">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-amber-600" />
                <span className="text-sm font-medium text-amber-800">Demo Mode</span>
                <Badge variant="outline" className="bg-amber-200 text-amber-800 border-amber-400 text-xs">
                  Active
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-amber-700">End Demo</span>
                <Switch 
                  checked={demoMode}
                  onCheckedChange={(checked) => {
                    if (!checked) {
                      clearDemoData();
                    }
                  }}
                  className="data-[state=checked]:bg-amber-500"
                />
              </div>
            </div>
            
            {/* TTS Audio Controls */}
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-amber-300/50">
              <Volume2 className="w-4 h-4 text-amber-600" />
              <span className="text-xs text-amber-700 mr-2">Audio Guide:</span>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleTTSPlayPause}
                className={`h-7 w-7 p-0 rounded-full ${
                  ttsPlaying && !ttsPaused 
                    ? 'bg-amber-500 text-white hover:bg-amber-600' 
                    : 'bg-amber-200 text-amber-700 hover:bg-amber-300'
                }`}
                title={ttsPlaying && !ttsPaused ? "Pause" : ttsPaused ? "Resume" : "Play"}
              >
                {ttsPlaying && !ttsPaused ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                )}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleTTSStop}
                disabled={!ttsPlaying && !ttsPaused}
                className="h-7 w-7 p-0 rounded-full bg-amber-200 text-amber-700 hover:bg-amber-300 disabled:opacity-40"
                title="Stop"
              >
                <Square className="w-3 h-3" />
              </Button>
              
              <span className="text-xs text-amber-600 ml-1">
                {ttsPlaying && !ttsPaused ? "Playing..." : ttsPaused ? "Paused" : "Ready"}
              </span>
            </div>
          </div>
        ) : (
          <div className="mx-4 mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-blue-800">
                <span className="font-medium">New here?</span> Try demo mode with audio guide
              </span>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadDemoData}
              className="h-7 gap-1.5 bg-blue-100 text-blue-700 border-blue-300 hover:bg-blue-200 hover:text-blue-800"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Load Demo
            </Button>
          </div>
        )}
        
        <CardHeader className="text-center pb-2 pt-4">
          <div className="flex justify-center mb-4">
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center relative ${
              providerConfig 
                ? `bg-gradient-to-br ${providerConfig.bgColor}` 
                : 'bg-gradient-to-br from-primary/20 to-primary/5'
            }`}>
              {/* Glow effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/30 to-transparent blur-xl" />
              {providerConfig ? (
                <providerConfig.icon className={`w-10 h-10 ${providerConfig.color} relative z-10`} />
              ) : (
                <Shield className="w-10 h-10 text-primary relative z-10" />
              )}
            </div>
          </div>
          <CardTitle className="text-3xl font-display bg-gradient-to-r from-primary via-emerald-600 to-primary bg-clip-text text-transparent">
            Welcome to FocusOS™
          </CardTitle>
          <CardDescription className="space-y-2">
            <span className="block text-base font-medium text-primary/80">Who are you? — Define your agency identity</span>
            <span className="block text-sm">The Compliance Operating System for Ohio HCBS Providers</span>
            {providerConfig && (
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${providerConfig.bgColor} ${providerConfig.color} mt-2 shadow-sm`}>
                <providerConfig.icon className="w-4 h-4" />
                {providerConfig.shortLabel}
              </span>
            )}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Progress with gradient */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground font-medium">Step {currentStep + 1} of {totalSteps}</span>
              <span className="font-semibold bg-gradient-to-r from-primary to-emerald-600 bg-clip-text text-transparent">
                {Math.round(progress)}% complete
              </span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary via-emerald-500 to-amber-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Step indicators */}
          {renderStepIndicators()}

          {/* Step Content */}
          <div className="min-h-[320px] animate-fade-in">
            {renderStepContent()}
          </div>

          {/* Navigation */}
          <div className="flex justify-between pt-4 border-t border-primary/10">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="gap-2 border-primary/20 hover:bg-primary/5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button 
              onClick={handleNext} 
              className="gap-2 bg-gradient-to-r from-primary to-emerald-600 hover:from-primary/90 hover:to-emerald-600/90 shadow-lg shadow-primary/25"
            >
              {currentStep === totalSteps - 1 ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  Complete Setup
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
      )}
    </div>
  );
}
