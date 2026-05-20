import { useState, useEffect } from "react";
import { DataExportCard } from "@/components/DataExportCard";
import { MFAEnrollmentCard } from "@/components/security/MFAEnrollmentCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { useColorTheme, COLOR_THEMES, ColorTheme } from "@/hooks/useColorTheme";
import { cn } from "@/lib/utils";
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Mail,
  Save,
  ArrowLeft,
  Check,
  Sliders
} from "lucide-react";
import { FeatureTogglesTab } from "@/components/profile/FeatureTogglesTab";
import { NotificationCcSettingsCard } from "@/components/profile/NotificationCcSettingsCard";

interface UserSettings {
  displayName: string;
  email: string;
  notifications: {
    emailAlerts: boolean;
    complianceReminders: boolean;
    trainingUpdates: boolean;
    weeklyDigest: boolean;
  };
  preferences: {
    defaultView: string;
    timezone: string;
    compactMode: boolean;
  };
}

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { colorTheme, setColorTheme } = useColorTheme();
  
  const [settings, setSettings] = useState<UserSettings>({
    displayName: "",
    email: "",
    notifications: {
      emailAlerts: true,
      complianceReminders: true,
      trainingUpdates: true,
      weeklyDigest: false,
    },
    preferences: {
      defaultView: "dashboard",
      timezone: "America/New_York",
      compactMode: false,
    },
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
    if (user) {
      // Load saved settings from localStorage
      const savedSettings = localStorage.getItem(`user_settings_${user.id}`);
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      } else {
        setSettings(prev => ({
          ...prev,
          displayName: user.user_metadata?.full_name || user.email?.split("@")[0] || "",
          email: user.email || "",
        }));
      }
    }
  }, [user, loading, navigate]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save to localStorage
      if (user) {
        localStorage.setItem(`user_settings_${user.id}`, JSON.stringify(settings));
      }
      toast({
        title: "Settings saved",
        description: "Your preferences have been updated successfully.",
      });
    } catch {
      toast({
        title: "Error saving settings",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 container py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-8 text-center sm:text-left">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate(-1)}
              className="hidden sm:flex"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">Profile & Settings</h1>
              <p className="text-xs sm:text-sm text-foreground">Manage your account</p>
            </div>
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-5 lg:w-auto lg:inline-grid">
              <TabsTrigger value="profile" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
                <User className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Profile</span>
              </TabsTrigger>
              <TabsTrigger value="notifications" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
                <Bell className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Notifs</span>
              </TabsTrigger>
              <TabsTrigger value="preferences" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
                <Palette className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Prefs</span>
              </TabsTrigger>
              <TabsTrigger value="features" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
                <Sliders className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Features</span>
              </TabsTrigger>
              <TabsTrigger value="security" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
                <Shield className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Security</span>
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    Profile Information
                  </CardTitle>
                  <CardDescription>
                    Update your personal information and how others see you
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="displayName">Display Name</Label>
                      <Input
                        id="displayName"
                        value={settings.displayName}
                        onChange={(e) => setSettings(prev => ({ ...prev, displayName: e.target.value }))}
                        placeholder="Your name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={settings.email}
                        disabled
                        className="bg-muted"
                      />
                      <p className="text-xs text-muted-foreground">Email cannot be changed here</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications" className="space-y-6">
              <NotificationCcSettingsCard />
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary" />
                    Notification Settings
                  </CardTitle>
                  <CardDescription>
                    Choose what updates you want to receive
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="emailAlerts" className="text-base">Email Alerts</Label>
                        <p className="text-sm text-foreground">
                          Receive important system notifications via email
                        </p>
                      </div>
                      <Switch
                        id="emailAlerts"
                        checked={settings.notifications.emailAlerts}
                        onCheckedChange={(checked) => setSettings(prev => ({
                          ...prev,
                          notifications: { ...prev.notifications, emailAlerts: checked }
                        }))}
                      />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="complianceReminders" className="text-base">Compliance Reminders</Label>
                        <p className="text-sm text-foreground">
                          Get reminded about upcoming compliance deadlines
                        </p>
                      </div>
                      <Switch
                        id="complianceReminders"
                        checked={settings.notifications.complianceReminders}
                        onCheckedChange={(checked) => setSettings(prev => ({
                          ...prev,
                          notifications: { ...prev.notifications, complianceReminders: checked }
                        }))}
                      />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="trainingUpdates" className="text-base">Training Updates</Label>
                        <p className="text-sm text-foreground">
                          Notifications about new training courses and certifications
                        </p>
                      </div>
                      <Switch
                        id="trainingUpdates"
                        checked={settings.notifications.trainingUpdates}
                        onCheckedChange={(checked) => setSettings(prev => ({
                          ...prev,
                          notifications: { ...prev.notifications, trainingUpdates: checked }
                        }))}
                      />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="weeklyDigest" className="text-base">Weekly Digest</Label>
                        <p className="text-sm text-foreground">
                          Receive a weekly summary of your compliance status
                        </p>
                      </div>
                      <Switch
                        id="weeklyDigest"
                        checked={settings.notifications.weeklyDigest}
                        onCheckedChange={(checked) => setSettings(prev => ({
                          ...prev,
                          notifications: { ...prev.notifications, weeklyDigest: checked }
                        }))}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Preferences Tab */}
            <TabsContent value="preferences">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5 text-primary" />
                    App Preferences
                  </CardTitle>
                  <CardDescription>
                    Customize how the app looks and behaves
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="defaultView">Default View</Label>
                      <Select
                        value={settings.preferences.defaultView}
                        onValueChange={(value) => setSettings(prev => ({
                          ...prev,
                          preferences: { ...prev.preferences, defaultView: value }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select default view" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="command-center">Command Center</SelectItem>
                          <SelectItem value="calendar">Compliance Calendar</SelectItem>
                          <SelectItem value="training">Training Center</SelectItem>
                          <SelectItem value="documents">Document Vault</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <Select
                        value={settings.preferences.timezone}
                        onValueChange={(value) => setSettings(prev => ({
                          ...prev,
                          preferences: { ...prev.preferences, timezone: value }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select timezone" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="America/New_York">Eastern Time</SelectItem>
                          <SelectItem value="America/Chicago">Central Time</SelectItem>
                          <SelectItem value="America/Denver">Mountain Time</SelectItem>
                          <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="compactMode" className="text-base">Compact Mode</Label>
                      <p className="text-sm text-foreground">
                        Use a more condensed layout to show more content
                      </p>
                    </div>
                    <Switch
                      id="compactMode"
                      checked={settings.preferences.compactMode}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        preferences: { ...prev.preferences, compactMode: checked }
                      }))}
                    />
                  </div>
                  <Separator />
                  
                  {/* Color Theme Selector */}
                  <div className="space-y-4">
                    <div className="space-y-0.5">
                      <Label className="text-base">Color Theme</Label>
                      <p className="text-sm text-foreground">
                        Choose a color palette that suits your style
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {COLOR_THEMES.map((theme) => (
                        <button
                          key={theme.id}
                          onClick={() => {
                            setColorTheme(theme.id);
                            toast({
                              title: "Theme Updated",
                              description: `Switched to ${theme.name} theme`,
                            });
                          }}
                          className={cn(
                            "relative p-3 rounded-lg border-2 transition-all duration-200 text-left",
                            colorTheme === theme.id
                              ? "border-primary ring-2 ring-primary/20"
                              : "border-border hover:border-primary/50"
                          )}
                        >
                          {/* Color Preview */}
                          <div className="flex gap-1.5 mb-2">
                            <div
                              className="w-6 h-6 rounded-full border border-white/20"
                              style={{ backgroundColor: theme.preview.background }}
                            />
                            <div
                              className="w-6 h-6 rounded-full"
                              style={{ backgroundColor: theme.preview.primary }}
                            />
                            <div
                              className="w-6 h-6 rounded-full"
                              style={{ backgroundColor: theme.preview.accent }}
                            />
                          </div>
                          <p className="font-medium text-sm">{theme.name}</p>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {theme.description}
                          </p>
                          {colorTheme === theme.id && (
                            <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                              <Check className="w-3 h-3 text-primary-foreground" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Features Tab */}
            <TabsContent value="features">
              <FeatureTogglesTab />
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security" className="space-y-6">
              <MFAEnrollmentCard />
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Security Settings
                  </CardTitle>
                  <CardDescription>
                    Manage your account security and privacy
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-0.5">
                        <p className="font-medium">Password</p>
                        <p className="text-sm text-foreground">
                          Last changed: Never
                        </p>
                      </div>
                      <Button variant="outline">
                        Change Password
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-0.5">
                        <p className="font-medium">Account Email</p>
                        <p className="text-sm text-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {settings.email}
                        </p>
                      </div>
                      <Button variant="outline" disabled>
                        Verified
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Data Export (GDPR) */}
          <DataExportCard />

          {/* Save Button */}
          <div className="flex justify-end mt-8">
            <Button onClick={handleSave} disabled={isSaving} className="gap-2">
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
