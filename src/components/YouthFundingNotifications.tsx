import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Bell,
  BellRing,
  Mail,
  Smartphone,
  CheckCircle2,
  DollarSign,
  FileText,
  Calendar,
  AlertCircle,
  Settings,
  ExternalLink
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface NotificationPreferences {
  emailEnabled: boolean;
  pushEnabled: boolean;
  email: string;
  categories: {
    rateChanges: boolean;
    newPrograms: boolean;
    applicationDeadlines: boolean;
    policyUpdates: boolean;
    trainingOpportunities: boolean;
    grantAnnouncements: boolean;
  };
  programs: {
    bridges: boolean;
    iloh: boolean;
    ohtf: boolean;
    passport: boolean;
    dodd: boolean;
  };
  frequency: "immediate" | "daily" | "weekly";
}

const initialPreferences: NotificationPreferences = {
  emailEnabled: false,
  pushEnabled: false,
  email: "",
  categories: {
    rateChanges: true,
    newPrograms: true,
    applicationDeadlines: true,
    policyUpdates: false,
    trainingOpportunities: false,
    grantAnnouncements: true
  },
  programs: {
    bridges: true,
    iloh: true,
    ohtf: true,
    passport: false,
    dodd: false
  },
  frequency: "weekly"
};

const NOTIFICATION_CATEGORIES = [
  { id: "rateChanges", label: "Funding Rate Changes", icon: DollarSign, description: "When stipend or reimbursement rates change" },
  { id: "newPrograms", label: "New Program Announcements", icon: FileText, description: "New funding opportunities become available" },
  { id: "applicationDeadlines", label: "Application Deadlines", icon: Calendar, description: "Upcoming grant and contract deadlines" },
  { id: "policyUpdates", label: "Policy Updates", icon: AlertCircle, description: "Changes to program requirements or rules" },
  { id: "trainingOpportunities", label: "Training Opportunities", icon: ExternalLink, description: "Relevant training and certification events" },
  { id: "grantAnnouncements", label: "Grant Announcements", icon: DollarSign, description: "New grant cycles and RFPs" }
];

const PROGRAM_OPTIONS = [
  { id: "bridges", label: "Bridges Program" },
  { id: "iloh", label: "Independent Living Ohio (ILOH)" },
  { id: "ohtf", label: "Ohio Housing Trust Fund" },
  { id: "passport", label: "PASSPORT (Youth with DD)" },
  { id: "dodd", label: "DODD Residential Programs" }
];

export function YouthFundingNotifications() {
  const [preferences, setPreferences] = useLocalStorage<NotificationPreferences>(
    "youth-funding-notifications", 
    initialPreferences
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    setPreferences(prev => ({
      ...prev,
      categories: {
        ...prev.categories,
        [categoryId]: checked
      }
    }));
  };

  const handleProgramChange = (programId: string, checked: boolean) => {
    setPreferences(prev => ({
      ...prev,
      programs: {
        ...prev.programs,
        [programId]: checked
      }
    }));
  };

  const requestPushPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Push notifications are not supported in this browser");
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setPreferences(prev => ({ ...prev, pushEnabled: true }));
      toast.success("Push notifications enabled!");
      
      // Show a test notification
      new Notification("Youth Housing Funding Alerts", {
        body: "You'll now receive alerts about funding changes and new programs.",
        icon: "/favicon.png"
      });
    } else {
      toast.error("Push notification permission denied");
    }
  };

  const savePreferences = async () => {
    setIsSaving(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast.success("Notification preferences saved!");
    setIsSaving(false);
  };

  const enabledCategoriesCount = Object.values(preferences.categories).filter(Boolean).length;
  const enabledProgramsCount = Object.values(preferences.programs).filter(Boolean).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <BellRing className="h-5 w-5 text-primary" />
          <Badge variant="secondary">Notifications</Badge>
        </div>
        <CardTitle>Funding Change Notifications</CardTitle>
        <CardDescription>
          Get alerts when youth housing funding rates change or new programs are announced
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Notification Methods */}
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Settings className="h-4 w-4 text-primary" />
            Notification Methods
          </h3>
          
          {/* Email Notifications */}
          <div className="p-4 rounded-lg border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <Label className="font-medium">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive updates via email</p>
                </div>
              </div>
              <Switch
                checked={preferences.emailEnabled}
                onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, emailEnabled: checked }))}
              />
            </div>
            {preferences.emailEnabled && (
              <div className="pl-13">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={preferences.email}
                  onChange={(e) => setPreferences(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="your@email.com"
                  className="mt-1"
                />
              </div>
            )}
          </div>

          {/* Push Notifications */}
          <div className="p-4 rounded-lg border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Smartphone className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <Label className="font-medium">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Get instant browser notifications</p>
                </div>
              </div>
              {preferences.pushEnabled ? (
                <Badge className="bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Enabled
                </Badge>
              ) : (
                <Button variant="outline" size="sm" onClick={requestPushPermission}>
                  Enable
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Alert Categories */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              Alert Categories
            </h3>
            <Badge variant="secondary">{enabledCategoriesCount} selected</Badge>
          </div>
          
          <div className="grid md:grid-cols-2 gap-3">
            {NOTIFICATION_CATEGORIES.map((category) => (
              <div
                key={category.id}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  preferences.categories[category.id as keyof typeof preferences.categories]
                    ? "bg-primary/5 border-primary/30"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => handleCategoryChange(
                  category.id,
                  !preferences.categories[category.id as keyof typeof preferences.categories]
                )}
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={preferences.categories[category.id as keyof typeof preferences.categories]}
                    onCheckedChange={(checked) => handleCategoryChange(category.id, !!checked)}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <category.icon className="h-4 w-4 text-primary" />
                      <span className="font-medium text-sm">{category.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{category.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Programs to Monitor */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Programs to Monitor
            </h3>
            <Badge variant="secondary">{enabledProgramsCount} selected</Badge>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {PROGRAM_OPTIONS.map((program) => (
              <div
                key={program.id}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
                  preferences.programs[program.id as keyof typeof preferences.programs]
                    ? "bg-primary/10 border-primary"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => handleProgramChange(
                  program.id,
                  !preferences.programs[program.id as keyof typeof preferences.programs]
                )}
              >
                <Checkbox
                  checked={preferences.programs[program.id as keyof typeof preferences.programs]}
                  onCheckedChange={(checked) => handleProgramChange(program.id, !!checked)}
                />
                <span className="text-sm">{program.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Frequency */}
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            Notification Frequency
          </h3>
          
          <div className="flex flex-wrap gap-2">
            {[
              { value: "immediate", label: "Immediate" },
              { value: "daily", label: "Daily Digest" },
              { value: "weekly", label: "Weekly Summary" }
            ].map((option) => (
              <Button
                key={option.value}
                variant={preferences.frequency === option.value ? "default" : "outline"}
                size="sm"
                onClick={() => setPreferences(prev => ({ 
                  ...prev, 
                  frequency: option.value as NotificationPreferences["frequency"] 
                }))}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>

        <Button 
          onClick={savePreferences} 
          disabled={isSaving || (!preferences.emailEnabled && !preferences.pushEnabled)}
          className="w-full gap-2"
        >
          <CheckCircle2 className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save Notification Preferences"}
        </Button>

        {!preferences.emailEnabled && !preferences.pushEnabled && (
          <p className="text-sm text-muted-foreground text-center">
            Enable at least one notification method to save preferences
          </p>
        )}
      </CardContent>
    </Card>
  );
}
