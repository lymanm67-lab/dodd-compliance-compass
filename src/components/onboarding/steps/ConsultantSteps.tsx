import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Briefcase, Compass, MapPin, Users } from "lucide-react";

interface StepProps {
  formData: Record<string, any>;
  updateFormData: (field: string, value: any) => void;
}

// Practice Info Step (replaces AgencyInfoStep for consultants)
export function PracticeInfoStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
            <Briefcase className="w-4 h-4 text-violet-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Tell us about your practice</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Basic information about your consulting business
        </p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="firmName">Firm / Practice Name</Label>
          <Input
            id="firmName"
            placeholder="e.g., Apex HCBS Consulting"
            value={formData.firmName || ""}
            onChange={(e) => updateFormData("firmName", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contactName">Your Name</Label>
          <Input
            id="contactName"
            placeholder="e.g., Sarah Mitchell"
            value={formData.contactName || ""}
            onChange={(e) => updateFormData("contactName", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Specialties (check all that apply)</Label>
          <div className="space-y-2">
            {[
              "Agency Startup & Licensing",
              "DODD Compliance & Audits",
              "Billing & Revenue Cycle",
              "Staff Training & Development",
              "Quality Improvement",
              "EVV Implementation",
              "MCO Credentialing",
              "Succession Planning",
            ].map((specialty) => (
              <div key={specialty} className="flex items-center space-x-2">
                <Checkbox
                  id={`specialty-${specialty}`}
                  checked={(formData.specialties || []).includes(specialty)}
                  onCheckedChange={(checked) => {
                    const current = formData.specialties || [];
                    if (checked) {
                      updateFormData("specialties", [...current, specialty]);
                    } else {
                      updateFormData("specialties", current.filter((s: string) => s !== specialty));
                    }
                  }}
                />
                <Label htmlFor={`specialty-${specialty}`} className="text-sm">{specialty}</Label>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="regionsServed">Regions Served</Label>
          <Input
            id="regionsServed"
            placeholder="e.g., Central Ohio, Statewide"
            value={formData.regionsServed || ""}
            onChange={(e) => updateFormData("regionsServed", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

// Consulting Focus Step (replaces GoalsStep for consultants)
export function ConsultingFocusStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
            <Compass className="w-4 h-4 text-violet-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Your Consulting Focus</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Help us tailor the dashboard to your practice
        </p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Engagement Types (check all that apply)</Label>
          <div className="space-y-2">
            {[
              "New Agency Startup",
              "Compliance Turnaround",
              "Billing Optimization",
              "Survey Preparation",
              "Ongoing Retainer",
              "Staff Training Workshops",
            ].map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={`engagement-${type}`}
                  checked={(formData.engagementTypes || []).includes(type)}
                  onCheckedChange={(checked) => {
                    const current = formData.engagementTypes || [];
                    if (checked) {
                      updateFormData("engagementTypes", [...current, type]);
                    } else {
                      updateFormData("engagementTypes", current.filter((t: string) => t !== type));
                    }
                  }}
                />
                <Label htmlFor={`engagement-${type}`} className="text-sm">{type}</Label>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientCapacity">Target Client Capacity</Label>
          <select
            id="clientCapacity"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.clientCapacity || ""}
            onChange={(e) => updateFormData("clientCapacity", e.target.value)}
          >
            <option value="">Select capacity...</option>
            <option value="1-3">1–3 concurrent clients</option>
            <option value="4-8">4–8 concurrent clients</option>
            <option value="8+">8+ concurrent clients</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="growthGoal">Growth Goal</Label>
          <select
            id="growthGoal"
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={formData.growthGoal || ""}
            onChange={(e) => updateFormData("growthGoal", e.target.value)}
          >
            <option value="">Select goal...</option>
            <option value="scale">Scale my practice (hire associates)</option>
            <option value="boutique">Maintain boutique practice (solo)</option>
            <option value="team">Build a consulting team</option>
            <option value="transition">Transition to agency ownership</option>
          </select>
        </div>
        <div className="bg-violet-500/5 border border-violet-500/20 rounded-lg p-4 mt-4">
          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 text-violet-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-sm text-foreground">Your consultant dashboard</p>
              <p className="text-xs text-muted-foreground mt-1">
                Based on your selections, we'll customize your Command Center with client tracking, 
                project management, and the tools most relevant to your consulting focus.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
