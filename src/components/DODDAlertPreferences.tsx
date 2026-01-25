import { useState, useEffect } from "react";
import { 
  Bell, 
  BellOff, 
  Mail, 
  Smartphone, 
  Globe, 
  Clock, 
  Check, 
  X,
  Settings,
  Save
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useDODDSubscription } from "@/hooks/useDODDSubscription";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const ALERT_CATEGORIES = [
  { 
    id: "rules", 
    label: "Rule Changes", 
    description: "OAC administrative rule updates",
    icon: Globe
  },
  { 
    id: "training", 
    label: "Training Updates", 
    description: "New training requirements and opportunities",
    icon: Clock
  },
  { 
    id: "programs", 
    label: "Programs & Initiatives", 
    description: "Technology First, Employment First, etc.",
    icon: Settings
  },
  { 
    id: "forms", 
    label: "Forms & Documents", 
    description: "New or updated DODD forms",
    icon: Mail
  },
  { 
    id: "deadlines", 
    label: "Compliance Deadlines", 
    description: "Certification renewals, reporting deadlines",
    icon: Clock
  },
];

const IMPACT_LEVELS = [
  { value: "critical", label: "Critical", color: "bg-destructive/10 text-destructive border-destructive/30" },
  { value: "high", label: "High", color: "bg-orange-500/10 text-orange-700 border-orange-500/30" },
  { value: "medium", label: "Medium", color: "bg-amber-500/10 text-amber-700 border-amber-500/30" },
  { value: "low", label: "Low", color: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30" },
];

const FREQUENCY_OPTIONS = [
  { 
    value: "instant", 
    label: "Instant", 
    description: "Real-time alerts for each update",
    icon: Bell
  },
  { 
    value: "daily", 
    label: "Daily Digest", 
    description: "One email each morning at 8 AM",
    icon: Mail
  },
  { 
    value: "weekly", 
    label: "Weekly Digest", 
    description: "Summary every Monday morning",
    icon: Clock
  },
  { 
    value: "none", 
    label: "In-App Only", 
    description: "No emails, view updates in app",
    icon: Smartphone
  },
];

const PROVIDER_AREAS = [
  "Residential Services",
  "Day Services",
  "Employment Services",
  "Transportation",
  "Remote Support",
  "Homemaker Personal Care",
  "ICF/IID",
  "AFL/Adult Family Living",
  "Independent Providers",
];

export function DODDAlertPreferences() {
  const { user } = useAuth();
  const { 
    subscription, 
    isLoading, 
    upsertSubscription, 
    deleteSubscription, 
    isUpdating 
  } = useDODDSubscription();

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [notificationFrequency, setNotificationFrequency] = useState<'instant' | 'daily' | 'weekly' | 'none'>('daily');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["rules", "deadlines"]);
  const [selectedImpactLevels, setSelectedImpactLevels] = useState<string[]>(["critical", "high"]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [notifyAll, setNotifyAll] = useState(false);
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
  const [quietHoursStart, setQuietHoursStart] = useState("21:00");
  const [quietHoursEnd, setQuietHoursEnd] = useState("08:00");

  useEffect(() => {
    if (subscription) {
      setSelectedImpactLevels(subscription.impact_levels || ["critical", "high"]);
      setSelectedAreas(subscription.affected_areas || []);
      setEmailNotifications(subscription.email_notifications);
      setNotifyAll(subscription.notify_all);
      setNotificationFrequency(subscription.notification_frequency || 'daily');
    }
  }, [subscription]);

  const toggleCategory = (id: string) => {
    setSelectedCategories(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleImpactLevel = (level: string) => {
    setSelectedImpactLevels(prev =>
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const toggleArea = (area: string) => {
    setSelectedAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };

  const handleSave = () => {
    upsertSubscription({
      impact_levels: selectedImpactLevels,
      affected_areas: [...selectedCategories, ...selectedAreas],
      email_notifications: emailNotifications,
      notify_all: notifyAll,
      notification_frequency: notificationFrequency,
    });
  };

  const handleUnsubscribe = () => {
    if (window.confirm("Are you sure you want to unsubscribe from all DODD alerts?")) {
      deleteSubscription();
    }
  };

  const requestPushPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setPushNotifications(true);
        toast.success("Push notifications enabled!");
      } else {
        toast.error("Push notification permission denied");
      }
    } else {
      toast.error("Push notifications not supported in this browser");
    }
  };

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            DODD Alert Preferences
          </CardTitle>
          <CardDescription>
            Sign in to customize your notification preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link to="/auth">Sign In to Configure Alerts</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              DODD Alert Preferences
            </CardTitle>
            <CardDescription>
              Configure how and when you receive regulatory updates
            </CardDescription>
          </div>
          {subscription && (
            <Badge className="bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30">
              <Check className="h-3 w-3 mr-1" />
              Subscribed
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="py-8 text-center text-muted-foreground">Loading preferences...</div>
        ) : (
          <Tabs defaultValue="channels" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="channels">Channels</TabsTrigger>
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="schedule">Schedule</TabsTrigger>
            </TabsList>

            {/* Channels Tab */}
            <TabsContent value="channels" className="space-y-6">
              {/* Notification Methods */}
              <div className="space-y-4">
                <h3 className="font-semibold">Notification Methods</h3>
                
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <Label className="font-medium">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive updates via email</p>
                    </div>
                  </div>
                  <Switch 
                    checked={emailNotifications} 
                    onCheckedChange={setEmailNotifications} 
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <Label className="font-medium">Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">Browser push alerts</p>
                    </div>
                  </div>
                  {pushNotifications ? (
                    <Switch 
                      checked={pushNotifications} 
                      onCheckedChange={setPushNotifications} 
                    />
                  ) : (
                    <Button variant="outline" size="sm" onClick={requestPushPermission}>
                      Enable
                    </Button>
                  )}
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <Label className="font-medium">In-App Notifications</Label>
                      <p className="text-sm text-muted-foreground">Always enabled</p>
                    </div>
                  </div>
                  <Badge variant="secondary">Active</Badge>
                </div>
              </div>

              {/* Email Frequency */}
              {emailNotifications && (
                <div className="space-y-4">
                  <h3 className="font-semibold">Email Frequency</h3>
                  <RadioGroup
                    value={notificationFrequency}
                    onValueChange={(v) => setNotificationFrequency(v as typeof notificationFrequency)}
                    className="grid gap-3"
                  >
                    {FREQUENCY_OPTIONS.map(option => (
                      <div
                        key={option.value}
                        className={`flex items-center space-x-3 p-4 rounded-lg border cursor-pointer transition-all ${
                          notificationFrequency === option.value 
                            ? "border-primary bg-primary/5" 
                            : "hover:border-muted-foreground/50"
                        }`}
                        onClick={() => setNotificationFrequency(option.value as typeof notificationFrequency)}
                      >
                        <RadioGroupItem value={option.value} />
                        <option.icon className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1">
                          <Label className="font-medium cursor-pointer">{option.label}</Label>
                          <p className="text-sm text-muted-foreground">{option.description}</p>
                        </div>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              )}
            </TabsContent>

            {/* Content Tab */}
            <TabsContent value="content" className="space-y-6">
              {/* Notify All Toggle */}
              <div className="flex items-center justify-between p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div>
                  <Label className="font-medium">Notify me of ALL changes</Label>
                  <p className="text-sm text-muted-foreground">
                    Skip filtering—get every DODD update
                  </p>
                </div>
                <Switch checked={notifyAll} onCheckedChange={setNotifyAll} />
              </div>

              {!notifyAll && (
                <>
                  {/* Impact Levels */}
                  <div className="space-y-3">
                    <h3 className="font-semibold">Impact Levels</h3>
                    <p className="text-sm text-muted-foreground">Which severity levels do you want to monitor?</p>
                    <div className="flex flex-wrap gap-2">
                      {IMPACT_LEVELS.map(level => (
                        <Badge
                          key={level.value}
                          variant="outline"
                          className={`cursor-pointer transition-all px-4 py-2 ${
                            selectedImpactLevels.includes(level.value)
                              ? level.color + " border-2"
                              : "opacity-50 hover:opacity-100"
                          }`}
                          onClick={() => toggleImpactLevel(level.value)}
                        >
                          {selectedImpactLevels.includes(level.value) && <Check className="h-3 w-3 mr-1" />}
                          {level.label}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Categories */}
                  <div className="space-y-3">
                    <h3 className="font-semibold">Update Categories</h3>
                    <p className="text-sm text-muted-foreground">Select the types of updates you want to receive</p>
                    <div className="grid gap-3">
                      {ALERT_CATEGORIES.map(cat => (
                        <div
                          key={cat.id}
                          className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                            selectedCategories.includes(cat.id)
                              ? "border-primary bg-primary/5"
                              : "hover:border-muted-foreground/50"
                          }`}
                          onClick={() => toggleCategory(cat.id)}
                        >
                          <Checkbox 
                            checked={selectedCategories.includes(cat.id)}
                            onCheckedChange={() => toggleCategory(cat.id)}
                          />
                          <cat.icon className="h-5 w-5 text-muted-foreground" />
                          <div className="flex-1">
                            <Label className="font-medium cursor-pointer">{cat.label}</Label>
                            <p className="text-sm text-muted-foreground">{cat.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Provider Areas */}
                  <div className="space-y-3">
                    <h3 className="font-semibold">Service Areas (Optional)</h3>
                    <p className="text-sm text-muted-foreground">Filter by provider type or service area</p>
                    <div className="flex flex-wrap gap-2">
                      {PROVIDER_AREAS.map(area => (
                        <Badge
                          key={area}
                          variant="outline"
                          className={`cursor-pointer transition-all ${
                            selectedAreas.includes(area)
                              ? "bg-primary/10 text-primary border-primary/30"
                              : "opacity-60 hover:opacity-100"
                          }`}
                          onClick={() => toggleArea(area)}
                        >
                          {selectedAreas.includes(area) && <Check className="h-3 w-3 mr-1" />}
                          {area}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </TabsContent>

            {/* Schedule Tab */}
            <TabsContent value="schedule" className="space-y-6">
              {/* Quiet Hours */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Quiet Hours</h3>
                    <p className="text-sm text-muted-foreground">
                      Pause notifications during specific hours
                    </p>
                  </div>
                  <Switch 
                    checked={quietHoursEnabled} 
                    onCheckedChange={setQuietHoursEnabled} 
                  />
                </div>

                {quietHoursEnabled && (
                  <div className="grid grid-cols-2 gap-4 p-4 rounded-lg border">
                    <div className="space-y-2">
                      <Label>Start Time</Label>
                      <Input
                        type="time"
                        value={quietHoursStart}
                        onChange={(e) => setQuietHoursStart(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Time</Label>
                      <Input
                        type="time"
                        value={quietHoursEnd}
                        onChange={(e) => setQuietHoursEnd(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className="p-4 rounded-lg bg-muted/50">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Your Notification Summary
                </h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• {emailNotifications ? `Email: ${notificationFrequency}` : "Email: Disabled"}</li>
                  <li>• Push: {pushNotifications ? "Enabled" : "Disabled"}</li>
                  <li>• In-App: Always active</li>
                  {quietHoursEnabled && (
                    <li>• Quiet hours: {quietHoursStart} - {quietHoursEnd}</li>
                  )}
                  <li>• Categories: {notifyAll ? "All" : selectedCategories.length > 0 ? selectedCategories.join(", ") : "None selected"}</li>
                </ul>
              </div>
            </TabsContent>

            {/* Actions */}
            <div className="flex justify-between pt-4 border-t">
              {subscription && (
                <Button
                  variant="ghost"
                  onClick={handleUnsubscribe}
                  className="text-destructive hover:text-destructive"
                >
                  <BellOff className="h-4 w-4 mr-2" />
                  Unsubscribe
                </Button>
              )}
              <div className="flex-1" />
              <Button onClick={handleSave} disabled={isUpdating} className="gap-2">
                <Save className="h-4 w-4" />
                {isUpdating ? "Saving..." : "Save Preferences"}
              </Button>
            </div>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}
