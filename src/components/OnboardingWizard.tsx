import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Building2, 
  Users, 
  Bell, 
  Shield, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Target,
  Calendar
} from "lucide-react";
import { toast } from "sonner";
import { useOnboardingProgress } from "@/hooks/useOnboardingProgress";

interface OnboardingWizardProps {
  onComplete: () => void;
}

const steps = [
  { id: "agency_info", title: "Agency Info", icon: Building2 },
  { id: "team_setup", title: "Team Setup", icon: Users },
  { id: "notifications", title: "Notifications", icon: Bell },
  { id: "goals", title: "Goals", icon: Target },
];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const { completeOnboarding } = useOnboardingProgress();
  const [formData, setFormData] = useState({
    agencyName: "",
    agencySize: "",
    role: "",
    teamSize: "",
    inviteEmails: "",
    enableEmailNotifications: true,
    enablePushNotifications: true,
    reminderDays: "30",
    primaryGoal: "",
    reviewDate: "",
  });

  const progress = ((currentStep + 1) / steps.length) * 100;

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Save preferences to database and localStorage
      const metadata = {
        agency_info: { agencyName: formData.agencyName, agencySize: formData.agencySize, role: formData.role },
        team_setup: { teamSize: formData.teamSize, inviteEmails: formData.inviteEmails },
        notifications: { emailNotifications: formData.enableEmailNotifications, pushNotifications: formData.enablePushNotifications, reminderDays: formData.reminderDays },
        goals: { primaryGoal: formData.primaryGoal, reviewDate: formData.reviewDate },
      };
      
      await completeOnboarding(metadata);
      localStorage.setItem("agency-settings", JSON.stringify(formData));
      toast.success("Welcome to FocusOS!");
      onComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateFormData = (field: string, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Shield className="w-8 h-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-display">Welcome to FocusOS™</CardTitle>
          <CardDescription className="space-y-1">
            <span className="block">The Compliance Operating System for Ohio HCBS Providers</span>
            <span className="block text-xs text-muted-foreground/80">by Focused Driven Compliance, LLC</span>
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
        {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Step {currentStep + 1} of {steps.length}</span>
              <span className="font-medium text-primary">{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step indicators */}
          <div className="flex justify-between">
            {steps.map((step, index) => (
              <div 
                key={step.id}
                className={`flex flex-col items-center gap-1 ${
                  index === currentStep 
                    ? "text-primary" 
                    : index < currentStep 
                      ? "text-primary/60" 
                      : "text-muted-foreground"
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  index === currentStep 
                    ? "bg-primary text-primary-foreground" 
                    : index < currentStep 
                      ? "bg-primary/20 text-primary" 
                      : "bg-muted text-muted-foreground"
                }`}>
                  {index < currentStep ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span className="text-xs font-medium hidden sm:block">{step.title}</span>
              </div>
            ))}
          </div>

          {/* Step Content */}
          <div className="min-h-[280px] animate-fade-in">
            {currentStep === 0 && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold text-foreground">Tell us about your agency</h3>
                  <p className="text-sm text-muted-foreground">This helps us customize your experience</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="agencyName">Agency Name</Label>
                    <Input 
                      id="agencyName"
                      placeholder="e.g., Sunshine Care Services"
                      value={formData.agencyName}
                      onChange={(e) => updateFormData("agencyName", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="agencySize">Agency Size</Label>
                    <select
                      id="agencySize"
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                      value={formData.agencySize}
                      onChange={(e) => updateFormData("agencySize", e.target.value)}
                    >
                      <option value="">Select size...</option>
                      <option value="1-10">1-10 employees</option>
                      <option value="11-25">11-25 employees</option>
                      <option value="26-50">26-50 employees</option>
                      <option value="51-100">51-100 employees</option>
                      <option value="100+">100+ employees</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Your Role</Label>
                    <select
                      id="role"
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                      value={formData.role}
                      onChange={(e) => updateFormData("role", e.target.value)}
                    >
                      <option value="">Select role...</option>
                      <option value="owner">Agency Owner</option>
                      <option value="director">Director of Operations</option>
                      <option value="compliance">Compliance Manager</option>
                      <option value="admin">Administrator</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold text-foreground">Set up your team</h3>
                  <p className="text-sm text-muted-foreground">Invite team members to collaborate</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="teamSize">How many team members will use this?</Label>
                    <select
                      id="teamSize"
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                      value={formData.teamSize}
                      onChange={(e) => updateFormData("teamSize", e.target.value)}
                    >
                      <option value="">Select...</option>
                      <option value="just-me">Just me</option>
                      <option value="2-5">2-5 people</option>
                      <option value="6-10">6-10 people</option>
                      <option value="10+">10+ people</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inviteEmails">Invite team members (optional)</Label>
                    <textarea
                      id="inviteEmails"
                      className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                      placeholder="Enter email addresses, one per line"
                      value={formData.inviteEmails}
                      onChange={(e) => updateFormData("inviteEmails", e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">We'll send them an invitation to join your team</p>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold text-foreground">Notification Preferences</h3>
                  <p className="text-sm text-muted-foreground">Stay on top of compliance deadlines</p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium text-foreground">Email Notifications</p>
                        <p className="text-sm text-muted-foreground">Receive alerts via email</p>
                      </div>
                    </div>
                    <Checkbox 
                      checked={formData.enableEmailNotifications}
                      onCheckedChange={(checked) => updateFormData("enableEmailNotifications", checked as boolean)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium text-foreground">Push Notifications</p>
                        <p className="text-sm text-muted-foreground">Get instant alerts on your device</p>
                      </div>
                    </div>
                    <Checkbox 
                      checked={formData.enablePushNotifications}
                      onCheckedChange={(checked) => updateFormData("enablePushNotifications", checked as boolean)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reminderDays">Certification expiration reminder</Label>
                    <select
                      id="reminderDays"
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                      value={formData.reminderDays}
                      onChange={(e) => updateFormData("reminderDays", e.target.value)}
                    >
                      <option value="7">7 days before</option>
                      <option value="14">14 days before</option>
                      <option value="30">30 days before</option>
                      <option value="60">60 days before</option>
                      <option value="90">90 days before</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold text-foreground">Set your compliance goals</h3>
                  <p className="text-sm text-muted-foreground">What do you want to achieve?</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="primaryGoal">Primary Goal</Label>
                    <select
                      id="primaryGoal"
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                      value={formData.primaryGoal}
                      onChange={(e) => updateFormData("primaryGoal", e.target.value)}
                    >
                      <option value="">Select your main goal...</option>
                      <option value="audit-ready">Get audit-ready</option>
                      <option value="training">Improve staff training compliance</option>
                      <option value="documentation">Organize documentation</option>
                      <option value="certifications">Track certifications</option>
                      <option value="all">All of the above</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reviewDate">Next scheduled review (if known)</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        id="reviewDate"
                        type="date"
                        className="pl-10"
                        value={formData.reviewDate}
                        onChange={(e) => updateFormData("reviewDate", e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mt-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">You're all set!</p>
                        <p className="text-sm text-muted-foreground">
                          Click "Complete Setup" to start using your compliance command center.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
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
              {currentStep === steps.length - 1 ? "Complete Setup" : "Continue"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
