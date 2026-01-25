import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Mail, Smartphone, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface NotificationSettings {
  email_on_status_change: boolean;
  email_on_new_referral: boolean;
  email_on_placement: boolean;
  push_notifications_enabled: boolean;
}

export function YouthReferralNotificationSettings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<NotificationSettings>({
    email_on_status_change: true,
    email_on_new_referral: true,
    email_on_placement: true,
    push_notifications_enabled: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [browserNotificationSupport, setBrowserNotificationSupport] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default");

  useEffect(() => {
    // Check browser notification support
    if ("Notification" in window) {
      setBrowserNotificationSupport(true);
      setNotificationPermission(Notification.permission);
    }

    // Fetch settings
    const fetchSettings = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("youth_referral_notification_settings")
          .select("*")
          .eq("user_id", user.id)
          .single();

        if (error && error.code !== "PGRST116") throw error;

        if (data) {
          setSettings({
            email_on_status_change: data.email_on_status_change ?? true,
            email_on_new_referral: data.email_on_new_referral ?? true,
            email_on_placement: data.email_on_placement ?? true,
            push_notifications_enabled: data.push_notifications_enabled ?? false
          });
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [user]);

  const saveSettings = async (newSettings: NotificationSettings) => {
    if (!user) {
      toast.error("Please sign in to save settings");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("youth_referral_notification_settings")
        .upsert({
          user_id: user.id,
          ...newSettings
        }, {
          onConflict: "user_id"
        });

      if (error) throw error;

      setSettings(newSettings);
      toast.success("Notification settings saved");
    } catch (err) {
      console.error("Error saving settings:", err);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (key: keyof NotificationSettings) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    await saveSettings(newSettings);
  };

  const requestBrowserNotifications = async () => {
    if (!("Notification" in window)) {
      toast.error("Browser notifications not supported");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);

      if (permission === "granted") {
        await saveSettings({ ...settings, push_notifications_enabled: true });
        
        // Show test notification
        new Notification("Notifications Enabled!", {
          body: "You'll now receive alerts for referral updates",
          icon: "/favicon.png"
        });
      } else {
        toast.error("Notification permission denied");
      }
    } catch (err) {
      console.error("Error requesting permission:", err);
      toast.error("Failed to enable notifications");
    }
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">
            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Sign in to manage notification settings</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-10 bg-muted rounded" />
            <div className="h-10 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Notification Settings
        </CardTitle>
        <CardDescription>
          Configure how you receive updates about referral status changes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Email Notifications */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <h4 className="font-medium">Email Notifications</h4>
          </div>

          <div className="space-y-3 pl-6">
            <div className="flex items-center justify-between">
              <Label htmlFor="status_change" className="cursor-pointer">
                Status changes
                <p className="text-xs text-muted-foreground font-normal">
                  Get notified when a referral status is updated
                </p>
              </Label>
              <Switch
                id="status_change"
                checked={settings.email_on_status_change}
                onCheckedChange={() => handleToggle("email_on_status_change")}
                disabled={saving}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="new_referral" className="cursor-pointer">
                New referrals
                <p className="text-xs text-muted-foreground font-normal">
                  Confirmation when you add a new referral
                </p>
              </Label>
              <Switch
                id="new_referral"
                checked={settings.email_on_new_referral}
                onCheckedChange={() => handleToggle("email_on_new_referral")}
                disabled={saving}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="placement" className="cursor-pointer">
                Successful placements
                <p className="text-xs text-muted-foreground font-normal">
                  Celebrate when a youth is placed in housing
                </p>
              </Label>
              <Switch
                id="placement"
                checked={settings.email_on_placement}
                onCheckedChange={() => handleToggle("email_on_placement")}
                disabled={saving}
              />
            </div>
          </div>
        </div>

        {/* Browser Notifications */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-muted-foreground" />
            <h4 className="font-medium">Browser Notifications</h4>
          </div>

          <div className="pl-6">
            {!browserNotificationSupport ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">Browser notifications not supported</span>
              </div>
            ) : notificationPermission === "granted" ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                  <span className="text-sm">Browser notifications enabled</span>
                </div>
                <Badge variant="outline" className="text-[hsl(var(--traffic-green))]">
                  Active
                </Badge>
              </div>
            ) : notificationPermission === "denied" ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <span className="text-sm">Notifications blocked. Enable in browser settings.</span>
              </div>
            ) : (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={requestBrowserNotifications}
                disabled={saving}
              >
                <Bell className="h-4 w-4 mr-2" />
                Enable Browser Notifications
              </Button>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            Email notifications are sent to your account email ({user?.email}). 
            You can change your email in account settings.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
