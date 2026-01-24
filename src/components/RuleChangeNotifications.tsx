import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Bell, BellRing, Check, Mail, Calendar, Zap, Clock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDODDSubscription } from "@/hooks/useDODDSubscription";

const ruleCategories = [
  { id: "provider_cert", label: "Provider Certification (5123-2)", description: "Certification requirements and renewals" },
  { id: "waiver_services", label: "Waiver Services (5123-9)", description: "Service documentation and billing" },
  { id: "mui_ui", label: "MUI/UI Reporting (5123-17)", description: "Incident reporting and investigations" },
  { id: "individual_rights", label: "Individual Rights (5123-6)", description: "Rights protections and restrictions" },
  { id: "staffing", label: "Staffing Requirements (5123-2-08)", description: "Training and supervision" },
  { id: "billing", label: "Billing & Reimbursement (5123-9-33)", description: "Service billing and claims" },
];

const impactLevels = [
  { id: "high", label: "High Impact", description: "Major changes requiring immediate action" },
  { id: "medium", label: "Medium Impact", description: "Moderate changes with compliance implications" },
  { id: "low", label: "Low Impact", description: "Minor clarifications or updates" },
];

const frequencyOptions = [
  { id: "instant", label: "Instant", description: "Get notified immediately when changes occur", icon: Zap },
  { id: "daily", label: "Daily Digest", description: "Receive a daily summary of all changes", icon: Clock },
  { id: "weekly", label: "Weekly Digest", description: "Get a weekly roundup every Monday", icon: Calendar },
];

export function RuleChangeNotifications() {
  const { user } = useAuth();
  const { subscription, isLoading: subscriptionLoading } = useDODDSubscription();
  const [preferences, setPreferences] = useLocalStorage("rule-notification-prefs", {
    enabled: false,
    emailEnabled: false,
    categories: ["provider_cert", "mui_ui"] as string[],
    impactLevels: ["high", "medium"] as string[],
    frequency: "weekly" as "instant" | "daily" | "weekly" | "none",
  });
  const [saving, setSaving] = useState(false);

  // Sync with database subscription when loaded
  useEffect(() => {
    if (subscription && !subscriptionLoading) {
      setPreferences(prev => ({
        ...prev,
        enabled: subscription.email_notifications || false,
        emailEnabled: subscription.email_notifications || false,
        categories: subscription.affected_areas || prev.categories,
        impactLevels: subscription.impact_levels || prev.impactLevels,
        frequency: (subscription.notification_frequency as "instant" | "daily" | "weekly" | "none") || "weekly",
      }));
    }
  }, [subscription, subscriptionLoading]);

  const toggleCategory = (categoryId: string) => {
    setPreferences((prev) => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter((id) => id !== categoryId)
        : [...prev.categories, categoryId],
    }));
  };

  const toggleImpact = (impactId: string) => {
    setPreferences((prev) => ({
      ...prev,
      impactLevels: prev.impactLevels.includes(impactId)
        ? prev.impactLevels.filter((id) => id !== impactId)
        : [...prev.impactLevels, impactId],
    }));
  };

  const handleSave = async () => {
    if (!user) {
      toast.error("Please sign in to save notification preferences");
      return;
    }

    setSaving(true);
    try {
      // Update DODD subscription preferences
      const { error } = await supabase
        .from("dodd_subscriptions")
        .upsert({
          user_id: user.id,
          email_notifications: preferences.emailEnabled,
          affected_areas: preferences.categories,
          impact_levels: preferences.impactLevels,
          notification_frequency: preferences.frequency,
          notify_all: preferences.categories.length === ruleCategories.length,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id" });

      if (error) throw error;

      toast.success("Notification preferences saved!");
    } catch (error) {
      console.error("Error saving preferences:", error);
      toast.error("Failed to save preferences");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <CardTitle>Rule Change Notifications</CardTitle>
            <CardDescription>
              Get alerted when administrative rules are updated
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Master Toggle */}
        <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-muted-foreground" />
            <div>
              <Label htmlFor="notifications-enabled" className="font-medium">
                Enable Rule Change Alerts
              </Label>
              <p className="text-sm text-muted-foreground">
                Receive notifications when DODD rules are updated
              </p>
            </div>
          </div>
          <Switch
            id="notifications-enabled"
            checked={preferences.enabled}
            onCheckedChange={(checked) => setPreferences((prev) => ({ ...prev, enabled: checked }))}
          />
        </div>

        {preferences.enabled && (
          <>
            {/* Email Toggle */}
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="email-enabled" className="font-medium">
                    Email Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Also send alerts to your email
                  </p>
                </div>
              </div>
              <Switch
                id="email-enabled"
                checked={preferences.emailEnabled}
                onCheckedChange={(checked) => setPreferences((prev) => ({ ...prev, emailEnabled: checked }))}
              />
            </div>

            {/* Notification Frequency */}
            {preferences.emailEnabled && (
              <div className="space-y-3">
                <Label className="text-sm font-medium">Notification Frequency</Label>
                <p className="text-sm text-muted-foreground mb-3">
                  Choose how often you want to receive email updates
                </p>
                <RadioGroup
                  value={preferences.frequency}
                  onValueChange={(value) => setPreferences((prev) => ({ 
                    ...prev, 
                    frequency: value as "instant" | "daily" | "weekly" | "none" 
                  }))}
                  className="space-y-2"
                >
                  {frequencyOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <div
                        key={option.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          preferences.frequency === option.id
                            ? "bg-primary/5 border-primary/30"
                            : "hover:bg-muted/50"
                        }`}
                        onClick={() => setPreferences((prev) => ({ 
                          ...prev, 
                          frequency: option.id as "instant" | "daily" | "weekly" | "none" 
                        }))}
                      >
                        <RadioGroupItem value={option.id} id={`freq-${option.id}`} />
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <div className="flex-1">
                          <Label htmlFor={`freq-${option.id}`} className="font-medium cursor-pointer">
                            {option.label}
                          </Label>
                          <p className="text-xs text-muted-foreground">{option.description}</p>
                        </div>
                        {option.id === "weekly" && (
                          <Badge variant="secondary" className="text-xs">Recommended</Badge>
                        )}
                      </div>
                    );
                  })}
                </RadioGroup>
              </div>
            )}

            {/* Rule Categories */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Rule Categories</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Select which rule areas you want to monitor
              </p>
              <div className="grid gap-2">
                {ruleCategories.map((category) => (
                  <div
                    key={category.id}
                    onClick={() => toggleCategory(category.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      preferences.categories.includes(category.id)
                        ? "bg-primary/5 border-primary/30"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <Checkbox
                      checked={preferences.categories.includes(category.id)}
                      onCheckedChange={() => toggleCategory(category.id)}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{category.label}</p>
                      <p className="text-xs text-muted-foreground">{category.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Impact Levels */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Impact Levels</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Filter notifications by change severity
              </p>
              <div className="flex flex-wrap gap-2">
                {impactLevels.map((level) => (
                  <Badge
                    key={level.id}
                    variant={preferences.impactLevels.includes(level.id) ? "default" : "outline"}
                    className="cursor-pointer py-2 px-3"
                    onClick={() => toggleImpact(level.id)}
                  >
                    {preferences.impactLevels.includes(level.id) && (
                      <Check className="w-3 h-3 mr-1" />
                    )}
                    {level.label}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4 border-t">
              <Button onClick={handleSave} disabled={saving || !user}>
                {saving ? "Saving..." : "Save Preferences"}
              </Button>
            </div>

            {!user && (
              <p className="text-sm text-muted-foreground text-center">
                Sign in to save your notification preferences
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
