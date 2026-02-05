import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Building2, 
  Users, 
  MapPin, 
  Settings, 
  Bell, 
  Target,
  Edit2,
  CheckCircle2,
  Volume2,
  FileText,
  Briefcase
} from "lucide-react";
import { ProviderTypeId, PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import { getOnboardingSteps } from "@/config/onboardingSteps";
import { speakText } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";

interface OnboardingReviewStepProps {
  formData: Record<string, any>;
  providerType: ProviderTypeId;
  onEditSection?: (stepIndex: number) => void;
  demoMode?: boolean;
}

// Category icons
const CATEGORY_ICONS: Record<string, React.ElementType> = {
  "Agency Information": Building2,
  "Practice Information": Briefcase,
  "Consulting Focus": Target,
  "Facility Setup": Building2,
  "Staff & Scheduling": Users,
  "Service Configuration": Settings,
  "Compliance & EVV": FileText,
  "Notifications": Bell,
  "Goals": Target,
  "Service Areas": MapPin,
};

// Group form data by category
function groupFormDataByCategory(
  formData: Record<string, any>, 
  providerType: ProviderTypeId
): Record<string, { label: string; value: any; stepIndex: number }[]> {
  const steps = getOnboardingSteps(providerType);
  const groups: Record<string, { label: string; value: any; stepIndex: number }[]> = {};

  // Map field names to readable labels and categories
  const fieldMappings: Record<string, { label: string; category: string }> = {
    agencyName: { label: "Agency Name", category: "Agency Information" },
    agencySize: { label: "Organization Size", category: "Agency Information" },
    role: { label: "Your Role", category: "Agency Information" },
    contactName: { label: "Primary Contact", category: "Agency Information" },
    contactEmail: { label: "Contact Email", category: "Agency Information" },
    contactPhone: { label: "Contact Phone", category: "Agency Information" },
    address: { label: "Address", category: "Agency Information" },
    licenseNumber: { label: "License Number", category: "Agency Information" },
    npiNumber: { label: "NPI Number", category: "Agency Information" },
    
    // Consultant-specific fields
    firmName: { label: "Firm Name", category: "Practice Information" },
    specialties: { label: "Specialties", category: "Practice Information" },
    regionsServed: { label: "Regions Served", category: "Practice Information" },
    engagementTypes: { label: "Engagement Types", category: "Consulting Focus" },
    clientCapacity: { label: "Client Capacity", category: "Consulting Focus" },
    growthGoal: { label: "Growth Goal", category: "Consulting Focus" },
    
    facilityCapacity: { label: "Facility Capacity", category: "Facility Setup" },
    facilityType: { label: "Facility Type", category: "Facility Setup" },
    homeCount: { label: "Number of Homes", category: "Facility Setup" },
    bedsPerHome: { label: "Beds Per Home", category: "Facility Setup" },
    bedCount: { label: "Bed Count", category: "Facility Setup" },
    
    caregiverCount: { label: "Number of Caregivers", category: "Staff & Scheduling" },
    staffCount: { label: "Staff Count", category: "Staff & Scheduling" },
    staffingDay: { label: "Day Shift Staff", category: "Staff & Scheduling" },
    staffingEvening: { label: "Evening Shift Staff", category: "Staff & Scheduling" },
    staffingNight: { label: "Night Shift Staff", category: "Staff & Scheduling" },
    shiftPattern: { label: "Shift Pattern", category: "Staff & Scheduling" },
    trackOvertime: { label: "Track Overtime", category: "Staff & Scheduling" },
    trackedCerts: { label: "Tracked Certifications", category: "Staff & Scheduling" },
    
    servicesOffered: { label: "Services Offered", category: "Service Configuration" },
    serviceTypes: { label: "Service Types", category: "Service Configuration" },
    serviceCounties: { label: "Service Counties", category: "Service Areas" },
    mcoEnrolled: { label: "MCO Enrollments", category: "Service Configuration" },
    
    evvEnabled: { label: "EVV Enabled", category: "Compliance & EVV" },
    evvVendor: { label: "EVV Vendor", category: "Compliance & EVV" },
    licenseExpiration: { label: "License Expiration", category: "Compliance & EVV" },
    
    enableEmailNotifications: { label: "Email Notifications", category: "Notifications" },
    enablePushNotifications: { label: "Push Notifications", category: "Notifications" },
    reminderDays: { label: "Reminder Days", category: "Notifications" },
    
    primaryGoal: { label: "Primary Goal", category: "Goals" },
    secondaryGoal: { label: "Secondary Goal", category: "Goals" },
    reviewDate: { label: "Next Review Date", category: "Goals" },
  };

  // Process form data
  Object.entries(formData).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    
    const mapping = fieldMappings[key];
    if (!mapping) return;

    const { label, category } = mapping;
    
    if (!groups[category]) {
      groups[category] = [];
    }

    // Find which step this field belongs to
    const stepIndex = steps.findIndex(step => {
      // Consultant-specific field matching
      if (key === "firmName" || key === "specialties" || key === "regionsServed") {
        return step.id === "practice_info";
      }
      if (key === "engagementTypes" || key === "clientCapacity" || key === "growthGoal") {
        return step.id === "consulting_focus";
      }
      // Match step based on field patterns
      if (key.includes("agency") || key.includes("contact") || key.includes("license") || key.includes("npi")) {
        return step.id === "agency_info";
      }
      if (key.includes("facility") || key.includes("home") || key.includes("bed")) {
        return ["facility_setup", "home_setup", "program_setup"].includes(step.id);
      }
      if (key.includes("staff") || key.includes("caregiver") || key.includes("shift") || key.includes("Certs")) {
        return ["staffing_ratios", "staff_scheduling", "caregiver_credentialing"].includes(step.id);
      }
      if (key.includes("service") || key.includes("mco")) {
        return ["service_types", "service_areas", "mco_enrollment"].includes(step.id);
      }
      if (key.includes("evv")) {
        return step.id === "evv_setup";
      }
      if (key.includes("notification") || key.includes("reminder")) {
        return step.id === "notifications";
      }
      if (key.includes("goal") || key.includes("review")) {
        return step.id === "goals";
      }
      return false;
    });

    groups[category].push({
      label,
      value,
      stepIndex: stepIndex + 1, // +1 because step 0 is provider selection
    });
  });

  return groups;
}

// Format value for display
function formatValue(value: any): string {
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  if (Array.isArray(value)) {
    return value.join(", ");
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

export function OnboardingReviewStep({
  formData,
  providerType,
  onEditSection,
  demoMode = false,
}: OnboardingReviewStepProps) {
  const providerConfig = PROVIDER_TYPE_CONFIG[providerType];
  const groupedData = useMemo(
    () => groupFormDataByCategory(formData, providerType),
    [formData, providerType]
  );

  const handlePlayReviewNarration = () => {
    const categories = Object.keys(groupedData);
    const narration = `
      Here's a summary of your agency setup for ${providerConfig?.shortLabel || providerType}.
      You've configured ${categories.length} sections: ${categories.join(", ")}.
      Review each section below and click Edit if you need to make changes.
      When everything looks correct, click Complete Setup to finish.
    `;
    speakText(narration);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            Review Your Setup
          </h3>
          <p className="text-sm text-muted-foreground">
            Confirm your agency configuration before completing setup
          </p>
        </div>
        
        {demoMode && (
          <Button
            variant="outline"
            size="sm"
            onClick={handlePlayReviewNarration}
            className="gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            Listen
          </Button>
        )}
      </div>

      {/* Provider type badge */}
      {providerConfig && (
        <div className={cn(
          "flex items-center gap-2 p-3 rounded-lg",
          providerConfig.bgColor
        )}>
          <providerConfig.icon className={cn("w-5 h-5", providerConfig.color)} />
          <span className={cn("font-medium", providerConfig.color)}>
            {providerConfig.label}
          </span>
          {demoMode && (
            <Badge variant="secondary" className="ml-auto">
              Demo Data
            </Badge>
          )}
        </div>
      )}

      {/* Grouped sections */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {Object.entries(groupedData).map(([category, items]) => {
          const CategoryIcon = CATEGORY_ICONS[category] || Settings;
          const firstStepIndex = items[0]?.stepIndex || 1;

          return (
            <Card key={category} className="border-primary/10">
              <CardHeader className="py-3 px-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <CategoryIcon className="w-4 h-4 text-primary" />
                    {category}
                  </CardTitle>
                  {onEditSection && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEditSection(firstStepIndex)}
                      className="h-7 gap-1 text-xs"
                    >
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="py-2 px-4">
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  {items.map(({ label, value }, index) => (
                    <div key={index} className="text-sm">
                      <span className="text-muted-foreground">{label}:</span>
                      <span className="ml-1 font-medium">{formatValue(value)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {Object.keys(groupedData).length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <p>No configuration data to review.</p>
          <p className="text-sm">Go back and fill in your agency details.</p>
        </div>
      )}
    </div>
  );
}
