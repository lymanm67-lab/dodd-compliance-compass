import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Shield, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { useOnboardingProgress } from "@/hooks/useOnboardingProgress";
import { ProviderTypeId, PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import { getOnboardingSteps, OnboardingStepConfig } from "@/config/onboardingSteps";
import { ProviderTypeStep } from "@/components/onboarding/ProviderTypeStep";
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

interface OnboardingWizardProps {
  onComplete: () => void;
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
  goals: GoalsStep,
};

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedProviderType, setSelectedProviderType] = useState<ProviderTypeId | null>(null);
  const { completeOnboarding } = useOnboardingProgress();
  const [formData, setFormData] = useState<Record<string, any>>({
    enableEmailNotifications: true,
    enablePushNotifications: true,
    reminderDays: "30",
  });

  // Get dynamic steps based on provider type
  const providerSteps = selectedProviderType 
    ? getOnboardingSteps(selectedProviderType) 
    : [];
  
  // Total steps = 1 (provider selection) + provider-specific steps
  const totalSteps = 1 + providerSteps.length;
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

    // Last step
    if (currentStep === totalSteps - 1) {
      // Save preferences to database and localStorage
      const metadata = {
        provider_type: selectedProviderType,
        ...formData,
      };
      
      await completeOnboarding(metadata);
      localStorage.setItem("agency-settings", JSON.stringify({ ...formData, providerType: selectedProviderType }));
      localStorage.setItem("selected-provider-type", selectedProviderType!);
      toast.success("Welcome to FocusOS!");
      onComplete();
      return;
    }

    // Move to next step
    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateFormData = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  // Get current step config (after provider selection)
  const currentStepConfig = currentStep > 0 ? providerSteps[currentStep - 1] : null;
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
            <span className="text-xs font-medium hidden sm:block truncate max-w-[60px]">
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
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              {providerConfig ? (
                <providerConfig.icon className={`w-8 h-8 ${providerConfig.color}`} />
              ) : (
                <Shield className="w-8 h-8 text-primary" />
              )}
            </div>
          </div>
          <CardTitle className="text-2xl font-display">Welcome to FocusOS™</CardTitle>
          <CardDescription className="space-y-1">
            <span className="block">The Compliance Operating System for Ohio HCBS Providers</span>
            {providerConfig && (
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs ${providerConfig.bgColor} ${providerConfig.color} mt-2`}>
                <providerConfig.icon className="w-3 h-3" />
                {providerConfig.shortLabel}
              </span>
            )}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Step {currentStep + 1} of {totalSteps}</span>
              <span className="font-medium text-primary">{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step indicators */}
          {renderStepIndicators()}

          {/* Step Content */}
          <div className="min-h-[320px] animate-fade-in">
            {renderStepContent()}
          </div>

          {/* Navigation */}
          <div className="flex justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button onClick={handleNext} className="gap-2">
              {currentStep === totalSteps - 1 ? "Complete Setup" : "Continue"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
